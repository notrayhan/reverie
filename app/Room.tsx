"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import type { Collectible } from "@/lib/room";
import { ROOM_THEMES } from "@/lib/room";
import { usePlayback } from "./usePlayback";
import { useArtColors } from "./useArtColors";
import RoomSceneSvg from "./RoomSceneSvg";
import type { RoomFocus } from "./RoomScene3D";
import Turntable, { TurntablePanel } from "./objects/Turntable";
import Shelf, { ShelfPanel } from "./objects/Shelf";
import Computer, { ComputerPanel, useStats } from "./objects/Computer";
import Collectibles from "./objects/Collectibles";

const RoomScene3D = dynamic(() => import("./RoomScene3D"), { ssr: false });

type Focus = RoomFocus;

const EMPTY_COLLECTIBLES: Collectible[] = [];

// Center-origin zoom transforms targeting exact object centers in the 1200x750
// RoomSceneSvg viewBox. Offset = (50% - objectCenter%).
// - CRT glass center: (928/1200 = 77.33%, 421/750 = 56.13%) -> (-27.33%, -6.13%)
// - Turntable center: (306/1200 = 25.5%, 540/750 = 72%)     -> (+24.5%, -22%)
// - Shelf center:     (660/1200 = 55%, 230/750 = 30.7%)     -> (-5%, +19.3%)
// - Poster center:    (59.8%, 49.0%) -> shifted up (-2.5%) to clear card below
const TRANSLATE: Record<Focus, string> = {
  room: "0%, 0%",
  computer: "-27.3333%, -6.1333%",
  turntable: "24.5%, -22%",
  shelf: "-5%, 19.3%",
  poster: "-9.8%, -2.5%",
};
const SCALE: Record<Focus, number> = {
  room: 1,
  computer: 3.1,
  turntable: 2.05,
  shelf: 2.1,
  poster: 2.35,
};

export default function Room({ accessToken }: { accessToken?: string }) {
  const playback = usePlayback(accessToken);
  const { playUri } = playback;
  const [focus, setFocus] = useState<Focus>("room");
  const [selectedCollectibleId, setSelectedCollectibleId] = useState<string | null>(null);
  const [use3d, setUse3d] = useState(true);
  const [computerSettled, setComputerSettled] = useState(false);

  const inRoom = focus === "room";

  const handleFallback = useCallback(() => {
    setUse3d(false);
    setComputerSettled(false);
  }, []);

  const handleFocus = useCallback((next: Focus) => {
    setSelectedCollectibleId(null);
    setComputerSettled(false);
    setFocus(next);
  }, []);

  const handleCameraSettled = useCallback((target: Focus, settled: boolean) => {
    setComputerSettled(target === "computer" && settled);
  }, []);

  const handleSelectCollectible = useCallback((id: string | null) => {
    setSelectedCollectibleId(id);
  }, []);

  const handlePlayTrack = useCallback(
    (id: string) => {
      setSelectedCollectibleId(null);
      playUri(`spotify:track:${id}`);
    },
    [playUri],
  );

  useEffect(() => {
    try {
      const probe = document.createElement("canvas");
      const gl = probe.getContext("webgl2") || probe.getContext("webgl");
      if (!gl) {
        setUse3d(false);
      } else {
        gl.getExtension("WEBGL_lose_context")?.loseContext();
      }
    } catch {
      setUse3d(false);
    }
  }, []);

  useEffect(() => {
    if (!selectedCollectibleId && inRoom) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key !== "Escape") return;
      if (selectedCollectibleId) setSelectedCollectibleId(null);
      else if (!inRoom) {
        setComputerSettled(false);
        setFocus("room");
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedCollectibleId, inRoom]);

  const { stats, loading, refresh } = useStats();
  useEffect(() => {
    if (focus === "computer") refresh();
  }, [focus, refresh]);

  const artColors = useArtColors(playback.nowPlaying?.artUrl);
  const themeId = stats?.roomTheme ?? "dusk";
  const themeLabel = ROOM_THEMES.find((t) => t.id === themeId)?.label ?? "dusk bedroom";
  const collectibles = stats?.collectibles ?? EMPTY_COLLECTIBLES;
  const selectedCollectible = collectibles.find((c) => c.id === selectedCollectibleId) ?? null;
  const playing = Boolean(playback.nowPlaying && !playback.paused);
  const topArtist = stats?.topArtists?.[0] ?? null;
  const fallbackTrack = stats?.topTracks?.[0] ?? null;
  const posterArt = topArtist?.imageUrl ?? fallbackTrack?.albumArtUrl ?? null;
  const posterIsArtist = Boolean(topArtist?.imageUrl);
  const posterLabel = posterIsArtist ? topArtist?.artist ?? null : fallbackTrack?.title ?? topArtist?.artist ?? null;
  const wallTracks = useMemo(
    () => (stats?.topTracks ?? []).filter((t) => t.albumArtUrl).slice(0, 2),
    [stats?.topTracks],
  );

  const viewportStyle = artColors
    ? ({
        "--lamp-live": artColors.lamp,
        "--glow-live": artColors.glow,
        "--wall-live": artColors.wallTint,
      } as React.CSSProperties)
    : undefined;

  return (
    <div
      className={`room-viewport ${use3d ? "is-3d" : ""}`}
      data-theme={themeId}
      style={viewportStyle}
    >
      {use3d ? (
        <>
          <RoomScene3D
            themeId={themeId}
            artColors={artColors}
            focus={focus}
            playing={playing}
            nowPlayingArtUrl={playback.nowPlaying?.artUrl}
            stats={stats}
            collectibles={collectibles}
            selectedCollectibleId={selectedCollectibleId}
            posterArt={posterArt}
            posterLabel={posterLabel}
            wallTracks={wallTracks}
            playable={Boolean(playback.deviceId)}
            onFocus={handleFocus}
            onSelectCollectible={handleSelectCollectible}
            onPlayTrack={handlePlayTrack}
            onFallback={handleFallback}
            onCameraSettled={handleCameraSettled}
          />
          <div className="sr-only">
            <button
              type="button"
              onClick={() => handleFocus("computer")}
              disabled={!inRoom}
            >
              Open the computer for your listening stats
            </button>
            <button
              type="button"
              onClick={() => handleFocus("turntable")}
              disabled={!inRoom}
            >
              Open the turntable for what is playing
            </button>
            <button
              type="button"
              onClick={() => handleFocus("shelf")}
              disabled={!inRoom}
            >
              Open the shelf for playlists and search
            </button>
            {posterArt && (
              <button
                type="button"
                onClick={() => handleFocus("poster")}
                disabled={!inRoom}
              >
                {posterLabel ? `Music poster: ${posterLabel}` : "Open poster"}
              </button>
            )}
            {wallTracks.map((track) => (
              <button
                key={track.id}
                type="button"
                onClick={() => {
                  setSelectedCollectibleId(null);
                  playback.playUri(`spotify:track:${track.id}`);
                }}
                disabled={!inRoom || !playback.deviceId}
              >
                {`Play ${track.title} by ${track.artist}`}
              </button>
            ))}
            {collectibles.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={selectedCollectibleId === item.id}
                onClick={() => setSelectedCollectibleId(selectedCollectibleId === item.id ? null : item.id)}
                disabled={!inRoom}
              >
                {`${item.label}: ${item.unlocked ? "unlocked" : `${item.progress} of ${item.target} ${item.unit}`}`}
              </button>
            ))}
          </div>
        </>
      ) : (
        <div
          className="room-scene"
          style={{
            transformOrigin: "50% 50%",
            transform: `scale(${SCALE[focus]}) translate(${TRANSLATE[focus]})`,
          }}
        >
          <RoomSceneSvg playing={playing} />

          {/* Personal music wall: top-artist poster and playable album sleeves. */}
          {posterArt && (
            <button
              type="button"
              className="wall-poster-frame"
              onClick={() => {
                setSelectedCollectibleId(null);
                setFocus("poster");
              }}
              disabled={!inRoom}
              title={posterLabel ? (posterIsArtist ? `top artist: ${posterLabel}` : `top track: ${posterLabel}`) : "your top artist"}
              aria-label={posterLabel ? `Music poster: ${posterLabel}` : "Open poster"}
            >
              <span className="wall-poster-tape wall-poster-tape--l" aria-hidden />
              <span className="wall-poster-tape wall-poster-tape--r" aria-hidden />
              <span className="wall-poster-print">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={posterArt} alt="" crossOrigin="anonymous" />
                {posterLabel && (
                  <span className="wall-poster-meta">
                    <span className="wall-poster-caption">{posterLabel}</span>
                  </span>
                )}
              </span>
            </button>
          )}

          {wallTracks.map((track, idx) => (
            <button
              key={track.id}
              type="button"
              className={`wall-sleeve wall-sleeve--${idx + 1}`}
              onClick={() => {
                setSelectedCollectibleId(null);
                playback.playUri(`spotify:track:${track.id}`);
              }}
              disabled={!inRoom || !playback.deviceId}
              title={`play ${track.title} by ${track.artist}`}
              aria-label={`Play ${track.title} by ${track.artist}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={track.albumArtUrl ?? ""} alt="" crossOrigin="anonymous" />
            </button>
          ))}

          <button
            className="room-object room-object--computer"
            onClick={() => {
              setSelectedCollectibleId(null);
              setFocus("computer");
            }}
            aria-label="Open the computer for your listening stats"
            disabled={!inRoom}
          >
            <Computer active={focus === "computer"} stats={stats} loading={loading} />
          </button>

          <button
            className="room-object room-object--turntable"
            onClick={() => {
              setSelectedCollectibleId(null);
              setFocus("turntable");
            }}
            aria-label="Open the turntable for what's playing"
            disabled={!inRoom}
          >
            <Turntable active={focus === "turntable"} nowPlaying={playback.nowPlaying} paused={playback.paused} />
          </button>

          <button
            className="room-object room-object--shelf"
            onClick={() => {
              setSelectedCollectibleId(null);
              setFocus("shelf");
            }}
            aria-label="Open the shelf for playlists and search"
            disabled={!inRoom}
          >
            <Shelf active={focus === "shelf"} />
          </button>

          <Collectibles
            items={collectibles}
            selectedId={selectedCollectibleId}
            onSelect={setSelectedCollectibleId}
            disabled={!inRoom}
          />
        </div>
      )}

      {!inRoom && (
        <div
          className={`room-overlay room-overlay--${focus}`}
          onClick={() => handleFocus("room")}
        >
          {focus === "computer" && (!use3d || computerSettled) && (
            <div
              className={`room-overlay-panel ${use3d ? "is-3d-panel" : "is-snapped"}`}
              onClick={(e) => e.stopPropagation()}
            >
              <ComputerPanel stats={stats} loading={loading} />
            </div>
          )}
          {focus === "turntable" && (
            <div className="room-overlay-panel" onClick={(e) => e.stopPropagation()}>
              <TurntablePanel nowPlaying={playback.nowPlaying} paused={playback.paused} playback={playback} />
            </div>
          )}
          {focus === "shelf" && (
            <div className="room-overlay-panel" onClick={(e) => e.stopPropagation()}>
              <ShelfPanel playback={playback} />
            </div>
          )}
          {focus === "poster" && (
            <div className="room-overlay-panel" onClick={(e) => e.stopPropagation()}>
              <div className="obj-panel obj-panel--sm">
                <h2>{posterLabel ?? "your poster"}</h2>
                <p style={{ margin: "0 0 6px", color: "var(--ink)" }}>
                  {posterIsArtist ? "this is your top artist." : "this is your top track."}
                </p>
                {posterIsArtist && topArtist && (
                  <p className="muted" style={{ margin: 0 }}>
                    {topArtist.minutes} min listened · {topArtist.plays}{" "}
                    {topArtist.plays === 1 ? "play" : "plays"}
                  </p>
                )}
                {!posterIsArtist && fallbackTrack && (
                  <p className="muted" style={{ margin: 0 }}>
                    {fallbackTrack.artist} · {fallbackTrack.plays}{" "}
                    {fallbackTrack.plays === 1 ? "play" : "plays"}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {!inRoom && (
        <button className="room-back" onClick={() => handleFocus("room")}>
          ← step back
        </button>
      )}

      {inRoom && (
        <div className="room-badge">
          {themeLabel}
        </div>
      )}

      {inRoom && selectedCollectible && (
        <div className="collectible-card" role="region" aria-label={selectedCollectible.label}>
          <div className="collectible-card-head">
            <span>{selectedCollectible.label}</span>
            <button
              type="button"
              className="collectible-card-close"
              onClick={() => setSelectedCollectibleId(null)}
              aria-label="Close collectible note"
            >
              ×
            </button>
          </div>
          <p className="collectible-card-rule">{selectedCollectible.rule}</p>
          <p className="collectible-card-progress">
            {selectedCollectible.unlocked
              ? "unlocked"
              : `${selectedCollectible.progress} / ${selectedCollectible.target} ${selectedCollectible.unit}`}
            {selectedCollectible.detail ? ` · top genre: ${selectedCollectible.detail}` : ""}
          </p>
        </div>
      )}

      {inRoom && (
        <p className="room-hint">hover to light up the turntable, shelf, computer, or a collectible.</p>
      )}
    </div>
  );
}
