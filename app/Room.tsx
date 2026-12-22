"use client";

import { useEffect, useState } from "react";
import { ROOM_THEMES } from "@/lib/room";
import { usePlayback } from "./usePlayback";
import { useArtColors } from "./useArtColors";
import RoomSceneSvg from "./RoomSceneSvg";
import Turntable, { TurntablePanel } from "./objects/Turntable";
import Shelf, { ShelfPanel } from "./objects/Shelf";
import Computer, { ComputerPanel, useStats } from "./objects/Computer";
import Collectibles from "./objects/Collectibles";

type Focus = "room" | "computer" | "turntable" | "shelf";

// Center-origin zoom transforms targeting exact object centers in the 1200x750
// RoomSceneSvg viewBox. Offset = (50% - objectCenter%).
// - CRT glass center: (928/1200 = 77.33%, 421/750 = 56.13%) -> (-27.33%, -6.13%)
// - Turntable center: (306/1200 = 25.5%, 540/750 = 72%)     -> (+24.5%, -22%)
// - Shelf center:     (660/1200 = 55%, 230/750 = 30.7%)     -> (-5%, +19.3%)
const TRANSLATE: Record<Focus, string> = {
  room: "0%, 0%",
  computer: "-27.3333%, -6.1333%",
  turntable: "24.5%, -22%",
  shelf: "-5%, 19.3%",
};
const SCALE: Record<Focus, number> = {
  room: 1,
  computer: 3.1,
  turntable: 2.05,
  shelf: 2.1,
};

export default function Room({ accessToken }: { accessToken?: string }) {
  const playback = usePlayback(accessToken);
  const [focus, setFocus] = useState<Focus>("room");
  const [selectedCollectibleId, setSelectedCollectibleId] = useState<string | null>(null);

  const inRoom = focus === "room";

  useEffect(() => {
    if (!selectedCollectibleId && inRoom) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key !== "Escape") return;
      if (selectedCollectibleId) setSelectedCollectibleId(null);
      else if (!inRoom) setFocus("room");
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
  const collectibles = stats?.collectibles ?? [];
  const selectedCollectible = collectibles.find((c) => c.id === selectedCollectibleId) ?? null;
  const playing = Boolean(playback.nowPlaying && !playback.paused);

  const viewportStyle = artColors
    ? ({
        "--lamp-live": artColors.lamp,
        "--glow-live": artColors.glow,
        "--wall-live": artColors.wallTint,
      } as React.CSSProperties)
    : undefined;

  return (
    <div
      className="room-viewport"
      data-theme={themeId}
      style={viewportStyle}
    >
      <div
        className="room-scene"
        style={{
          transformOrigin: "50% 50%",
          transform: `scale(${SCALE[focus]}) translate(${TRANSLATE[focus]})`,
        }}
      >
        <RoomSceneSvg playing={playing} />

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

      {!inRoom && (
        <div
          className={`room-overlay room-overlay--${focus}`}
          onClick={() => setFocus("room")}
        >
          {focus === "computer" && (
            <div
              className="room-overlay-panel is-snapped"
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
        </div>
      )}

      {!inRoom && (
        <button className="room-back" onClick={() => setFocus("room")}>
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
