"use client";

import { useState } from "react";
import { usePlayback } from "./usePlayback";
import Turntable from "./objects/Turntable";
import Shelf from "./objects/Shelf";
import Computer from "./objects/Computer";

type Focus = "room" | "computer" | "turntable" | "shelf";

// To CENTER an object in the viewport we cannot just set transform-origin to
// it (scaling from a point keeps that point where it already is, off-center).
// Instead, with a center origin, we translate the object's offset-from-center
// to the middle, THEN scale. TRANSLATE is the object center as % from viewport
// center: e.g. CRT at 77%/46% is +27%/-4% from center, so we translate -27%/+4%.
const TRANSLATE: Record<Focus, string> = {
  room: "0%, 0%",
  computer: "-28.75%, -1%",
  turntable: "30%, -10%",
  shelf: "0%, 26%",
};
const SCALE: Record<Focus, number> = {
  room: 1,
  computer: 3.2,
  turntable: 2.2,
  shelf: 2.2,
};

export default function Room({ accessToken }: { accessToken?: string }) {
  const playback = usePlayback(accessToken);
  const [focus, setFocus] = useState<Focus>("room");

  const inRoom = focus === "room";

  return (
    <div className="room-viewport">
      {/* The scene zooms toward the focused object; the object's panel renders
          in place on the object itself (counter-scaled to stay readable). */}
      <div
        className="room-scene"
        style={{
          transformOrigin: "50% 50%",
          transform: `scale(${SCALE[focus]}) translate(${TRANSLATE[focus]})`,
        }}
      >
        <div className="room-wall" />
        <div className="room-floor" />
        <div className="room-window" aria-hidden />

        <button
          className="room-object room-object--computer"
          onClick={() => setFocus("computer")}
          aria-label="Open the computer for your listening stats"
          disabled={!inRoom}
        >
          <Computer active={focus === "computer"} />
        </button>

        <button
          className="room-object room-object--turntable"
          onClick={() => setFocus("turntable")}
          aria-label="Open the turntable for what's playing"
          disabled={!inRoom}
        >
          <Turntable active={focus === "turntable"} nowPlaying={playback.nowPlaying} paused={playback.paused} playback={playback} />
        </button>

        <button
          className="room-object room-object--shelf"
          onClick={() => setFocus("shelf")}
          aria-label="Open the shelf for playlists and search"
          disabled={!inRoom}
        >
          <Shelf active={focus === "shelf"} playback={playback} />
        </button>
      </div>

      {!inRoom && (
        <button className="room-back" onClick={() => setFocus("room")}>
          ← step back
        </button>
      )}

      {inRoom && (
        <p className="room-hint">click the computer, the turntable, or the shelf.</p>
      )}
    </div>
  );
}
