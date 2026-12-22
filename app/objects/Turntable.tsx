"use client";

import { useState } from "react";
import type { usePlayback } from "../usePlayback";

type Playback = ReturnType<typeof usePlayback>;

// In-room hotspot over the illustrated turntable. Shows a warm hover glow and a
// subtle amber pulse while a record is spinning.
export default function Turntable({
  active,
  nowPlaying,
  paused,
}: {
  active: boolean;
  nowPlaying: Playback["nowPlaying"];
  paused: boolean;
}) {
  const playing = Boolean(nowPlaying && !paused);

  return (
    <div className={`obj-turntable ${active ? "is-active" : ""} ${playing ? "is-playing" : ""}`}>
      <span className="hotspot-glow hotspot-glow--turntable" aria-hidden />
      {playing && <span className="turntable-pulse" aria-hidden />}
      <span className="hotspot-label" aria-hidden>
        {nowPlaying ? "now playing" : "turntable"}
      </span>
    </div>
  );
}

// Panel: renders in the 1x overlay (outside the scaled scene) when active.
export function TurntablePanel({
  nowPlaying,
  paused,
  playback,
}: {
  nowPlaying: Playback["nowPlaying"];
  paused: boolean;
  playback: Playback;
}) {
  const [transferMsg, setTransferMsg] = useState<string | null>(null);
  const [transferring, setTransferring] = useState(false);

  async function onTransfer() {
    setTransferring(true);
    setTransferMsg("connecting…");
    try {
      const ok = await playback.transferHere();
      setTransferMsg(ok ? "playback moved here." : "could not transfer playback.");
    } finally {
      setTransferring(false);
    }
  }

  return (
    <div className="obj-panel obj-panel--sm">
      <h2>now playing</h2>
      <div className="np-header">
        {nowPlaying?.artUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={nowPlaying.artUrl}
            alt=""
            className="np-art"
            width={56}
            height={56}
            crossOrigin="anonymous"
          />
        )}
        <div style={{ minWidth: 0 }}>
          <div className="np-title">{nowPlaying ? nowPlaying.title : "nothing on the turntable"}</div>
          <div className="np-artist">
            {nowPlaying ? nowPlaying.artist : "find a record on the shelf and drop the needle."}
          </div>
        </div>
      </div>
      <div className="np-controls">
        <button className="reverie-btn-soft" onClick={playback.prevTrack} aria-label="Previous">
          ⏮
        </button>
        <button className="reverie-btn" onClick={playback.togglePlay} aria-label={paused ? "Play" : "Pause"}>
          {paused ? "▶ play" : "⏸ pause"}
        </button>
        <button className="reverie-btn-soft" onClick={playback.nextTrack} aria-label="Next">
          ⏭
        </button>
      </div>
      <button
        className="reverie-btn-soft np-transfer"
        onClick={onTransfer}
        disabled={!playback.deviceId || transferring}
      >
        transfer playback here
      </button>
      {transferMsg && <p className="np-queue-soon">{transferMsg}</p>}
      <p className="np-queue-soon">a proper queue is coming soon.</p>
    </div>
  );
}
