"use client";

import { useCallback, useEffect, useRef, useState } from "react";

// ---------------------------------------------------------------------------
// The playback engine. Owns the ONE Spotify Web Playback SDK player, measures
// ms_played by polling (see note below), persists plays, and exposes controls
// + search to the whole app. Lives once, near the room root, so every object
// panel (turntable, shelf) drives the same player.
//
// ms_played is measured by POLLING position ~1x/second, not by SDK events: the
// SDK only fires on user actions, so long playing stretches produce no events.
// Polling samples at a rate we control; a gap far larger than one tick is a
// seek and is capped so the skipped part is not counted. (Verified in
// scripts/ms-played-check.mjs.)
// ---------------------------------------------------------------------------

type TrackState = {
  id: string;
  name: string;
  artist: string;
  durationMs: number;
  msPlayed: number;
  lastPos: number;
};

export type SearchResult = {
  id: string;
  uri: string;
  name: string;
  artist: string;
  artUrl: string | null;
};

const POLL_MS = 1000;
const MAX_TICK_MS = POLL_MS + 700;

export function usePlayback(accessToken?: string) {
  const [deviceId, setDeviceId] = useState<string | null>(null);
  const [nowPlaying, setNowPlaying] = useState<{ title: string; artist: string; artUrl?: string } | null>(null);
  const [paused, setPaused] = useState(true);

  const currentRef = useRef<TrackState | null>(null);
  const playerRef = useRef<SpotifyPlayer | null>(null);
  const accessTokenRef = useRef<string | undefined>(accessToken);

  // Keep the latest refreshed Spotify token available to long-lived callbacks.
  useEffect(() => {
    accessTokenRef.current = accessToken;
  }, [accessToken]);

  const flushPlay = useCallback(async (trackId: string, msPlayed: number) => {
    if (msPlayed < 1000) return;
    try {
      await fetch("/api/plays", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ trackId, msPlayed }),
      });
    } catch {
      /* ignore — a lost play is not worth crashing the room */
    }
  }, []);

  const hasToken = Boolean(accessToken);

  useEffect(() => {
    if (!hasToken) return;

    function initPlayer() {
      if (playerRef.current) return;
      const player = new window.Spotify.Player({
        name: "Reverie",
        getOAuthToken: (cb) => {
          cb(accessTokenRef.current ?? "");
        },
        volume: 0.6,
      });

      player.addListener("ready", (arg) =>
        setDeviceId((arg as { device_id: string }).device_id),
      );

      player.addListener("player_state_changed", (arg) => {
        if (!arg) return;
        const state = arg as {
          paused: boolean;
          position: number;
          duration: number;
          track_window: {
            current_track: {
              id: string;
              name: string;
              artists: { name: string }[];
              album: { images: { url: string }[] };
            };
          };
        };
        const track = state.track_window.current_track;
        setPaused(state.paused);
        const prev = currentRef.current;
        const looped =
          prev &&
          prev.id === track.id &&
          prev.durationMs > 30000 &&
          prev.lastPos >= prev.durationMs - 5000 &&
          state.position < 5000;
        if (prev && prev.id === track.id && !looped) return;

        if (prev) flushPlay(prev.id, prev.msPlayed);

        const artist = track.artists.map((a) => a.name).join(", ");
        currentRef.current = {
          id: track.id,
          name: track.name,
          artist,
          durationMs: state.duration,
          msPlayed: 0,
          lastPos: state.position,
        };
        setNowPlaying({ title: track.name, artist, artUrl: track.album.images[0]?.url });
      });

      playerRef.current = player;
      player.connect();
    }

    // Reuse the SDK global if it already loaded (remount / React Strict Mode).
    if (window.Spotify?.Player) {
      initPlayer();
    } else {
      window.onSpotifyWebPlaybackSDKReady = initPlayer;
      if (!document.querySelector('script[src="https://sdk.scdn.co/spotify-player.js"]')) {
        const script = document.createElement("script");
        script.src = "https://sdk.scdn.co/spotify-player.js";
        script.async = true;
        document.body.appendChild(script);
      }
    }

    return () => {
      playerRef.current?.disconnect();
      playerRef.current = null;
      setDeviceId(null);
      window.onSpotifyWebPlaybackSDKReady = () => {};
    };
  }, [hasToken, flushPlay]);

  useEffect(() => {
    const intervalId = window.setInterval(async () => {
      const player = playerRef.current;
      const cur = currentRef.current;
      if (!player || !cur) return;
      const state = (await player.getCurrentState()) as
        | { paused: boolean; position: number }
        | null;
      // Ignore stale samples if player_state_changed swapped the track in flight.
      if (currentRef.current !== cur) return;
      if (!state || state.paused) {
        cur.lastPos = state?.position ?? cur.lastPos;
        return;
      }
      const delta = state.position - cur.lastPos;
      // Flush and reset only when a track wraps after reaching its end.
      if (cur.durationMs > 30000 && cur.lastPos >= cur.durationMs - 5000 && state.position < 5000) {
        flushPlay(cur.id, cur.msPlayed);
        cur.msPlayed = 0;
        cur.lastPos = state.position;
        return;
      }
      cur.lastPos = state.position;
      if (delta <= 0) return;
      cur.msPlayed += Math.min(delta, MAX_TICK_MS);
    }, POLL_MS);

    const onUnload = () => {
      const cur = currentRef.current;
      if (cur && cur.msPlayed >= 1000) {
        navigator.sendBeacon?.(
          "/api/plays",
          new Blob([JSON.stringify({ trackId: cur.id, msPlayed: cur.msPlayed })], {
            type: "application/json",
          }),
        );
      }
    };
    window.addEventListener("beforeunload", onUnload);
    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener("beforeunload", onUnload);
    };
  }, [flushPlay]);

  const togglePlay = useCallback(async () => {
    await playerRef.current?.togglePlay();
    setPaused((p) => !p);
  }, []);
  const nextTrack = useCallback(() => playerRef.current?.nextTrack(), []);
  const prevTrack = useCallback(() => playerRef.current?.previousTrack(), []);

  const transferHere = useCallback(async (): Promise<boolean> => {
    const token = accessTokenRef.current;
    if (!deviceId || !token) return false;
    try {
      const res = await fetch("https://api.spotify.com/v1/me/player", {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ device_ids: [deviceId], play: false }),
      });
      return res.ok;
    } catch {
      return false;
    }
  }, [deviceId]);

  const playUri = useCallback(
    async (uri: string): Promise<boolean> => {
      const token = accessTokenRef.current;
      if (!deviceId || !token) return false;
      try {
        const res = await fetch(`https://api.spotify.com/v1/me/player/play?device_id=${deviceId}`, {
          method: "PUT",
          headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
          body: JSON.stringify({ uris: [uri] }),
        });
        return res.ok;
      } catch {
        return false;
      }
    },
    [deviceId],
  );

  const search = useCallback(async (q: string): Promise<SearchResult[]> => {
    if (!q.trim()) return [];
    const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
    if (!res.ok) return [];
    const data = (await res.json()) as { tracks?: SearchResult[] };
    return data.tracks ?? [];
  }, []);

  return {
    deviceId,
    nowPlaying,
    paused,
    togglePlay,
    nextTrack,
    prevTrack,
    transferHere,
    playUri,
    search,
  };
}
