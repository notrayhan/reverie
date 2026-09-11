"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePlayback } from "./usePlayback";
import Turntable, { TurntablePanel } from "./objects/Turntable";
import Shelf, { ShelfPanel } from "./objects/Shelf";
import Computer, { ComputerPanel, useStats } from "./objects/Computer";

type Focus = "room" | "computer" | "turntable" | "shelf";

// To CENTER an object in the viewport we cannot just set transform-origin to
// it (scaling from a point keeps that point where it already is, off-center).
// Instead, with a center origin, we translate the object's offset-from-center
// to the middle, THEN scale. TRANSLATE is the object center as % from viewport
// center: e.g. CRT at 77%/46% is +27%/-4% from center, so we translate -27%/+4%.
const TRANSLATE: Record<Focus, string> = {
  room: "0%, 0%",
  computer: "-28.75%, -5%",
  turntable: "30%, -10%",
  shelf: "0%, 26%",
};
const SCALE: Record<Focus, number> = {
  room: 1,
  computer: 3.2,
  turntable: 2.2,
  shelf: 2.2,
};

// If the measured screen is smaller than this, snapping would cramp the stats,
// so we fall back to the centered panel. Guards tiny windows.
const MIN_SNAP_WIDTH = 260;
const MIN_SNAP_HEIGHT = 200;

type Rect = { left: number; top: number; width: number; height: number };

export default function Room({ accessToken }: { accessToken?: string }) {
  const playback = usePlayback(accessToken);
  const [focus, setFocus] = useState<Focus>("room");

  const inRoom = focus === "room";

  // Stats power both the always-on in-room preview and the snapped panel.
  // One fetch, one source of truth. Refresh when the computer is opened.
  const { stats, loading, refresh } = useStats();
  useEffect(() => {
    if (focus === "computer") refresh();
  }, [focus, refresh]);

  // Snap the computer's 1x stats panel onto the real (zoomed) CRT screen.
  // We measure the screen element instead of duplicating the transform math,
  // so it stays correct when the window resizes or the zoom constant changes.
  const viewportRef = useRef<HTMLDivElement>(null);
  const crtScreenRef = useRef<HTMLDivElement>(null);
  const [screenRect, setScreenRect] = useState<Rect | null>(null);

  const measureScreen = useCallback(() => {
    const viewport = viewportRef.current;
    const screen = crtScreenRef.current;
    if (!viewport || !screen) return;
    const v = viewport.getBoundingClientRect();
    const s = screen.getBoundingClientRect(); // includes the scene's transform
    // getBoundingClientRect is the border-box, so it includes the CRT's tan
    // bezel (scaled). Inset by the bezel fraction so the panel lands inside the
    // frame, not over it. The bezel is ~10px of a ~320px screen ≈ 3%.
    const inset = Math.min(s.width, s.height) * 0.045;
    setScreenRect({
      left: s.left - v.left + inset,
      top: s.top - v.top + inset,
      width: s.width - inset * 2,
      height: s.height - inset * 2,
    });
  }, []);

  // Re-measure on resize while the computer is open. Clear when we leave it.
  // We do NOT measure on open: at that moment the zoom has not run yet, so the
  // CRT is still at its small room size. Measuring then would snap the panel to
  // the wrong rect and cause a visible flash/jump. We wait for the zoom's
  // transitionend (below) to take the first, correct measurement.
  useEffect(() => {
    if (focus !== "computer") {
      setScreenRect(null);
      return;
    }
    // Backstop: if transitionend is missed, measure once the 700ms zoom is
    // surely done. Whichever fires first wins; the other is a no-op re-measure.
    const t = window.setTimeout(measureScreen, 760);
    window.addEventListener("resize", measureScreen);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("resize", measureScreen);
    };
  }, [focus, measureScreen]);

  // The zoom is a 700ms CSS transition; measure once it settles so we snap to
  // the final resting rect. This is the FIRST measurement, so the panel does
  // not appear until it can appear in the right place.
  function onSceneTransitionEnd(e: React.TransitionEvent) {
    if (e.propertyName === "transform" && focus === "computer") measureScreen();
  }

  const snap =
    screenRect &&
    screenRect.width >= MIN_SNAP_WIDTH &&
    screenRect.height >= MIN_SNAP_HEIGHT
      ? screenRect
      : null;

  return (
    <div className="room-viewport" ref={viewportRef}>
      {/* The scene zooms toward the focused object. The object's panel renders
          separately, at true 1x, in the overlay below — so its text is never
          magnified by the scene scale and stays crisp. */}
      <div
        className="room-scene"
        onTransitionEnd={onSceneTransitionEnd}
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
          <Computer active={focus === "computer"} screenRef={crtScreenRef} stats={stats} loading={loading} />
        </button>

        <button
          className="room-object room-object--turntable"
          onClick={() => setFocus("turntable")}
          aria-label="Open the turntable for what's playing"
          disabled={!inRoom}
        >
          <Turntable active={focus === "turntable"} nowPlaying={playback.nowPlaying} paused={playback.paused} />
        </button>

        <button
          className="room-object room-object--shelf"
          onClick={() => setFocus("shelf")}
          aria-label="Open the shelf for playlists and search"
          disabled={!inRoom}
        >
          <Shelf active={focus === "shelf"} />
        </button>
      </div>

      {/* 1x overlay: the active object's panel, over the zoomed room. The
          panel renders at true 1x so its text stays crisp. Placement and
          backdrop vary per object (see .room-overlay--* in CSS). */}
      {!inRoom && (
        <div
          className={`room-overlay room-overlay--${focus} ${focus === "computer" && !snap ? "room-overlay--waiting" : ""}`}
          onClick={() => setFocus("room")}
        >
          {/* Computer: render the crisp panel only once it is snapped onto the
              screen. Until then the always-on in-room preview shows through, so
              there is no small centered flash during the zoom. */}
          {focus === "computer" && snap && (
            <div
              className="room-overlay-panel is-snapped"
              onClick={(e) => e.stopPropagation()}
              style={{ position: "absolute", left: snap.left, top: snap.top, width: snap.width, height: snap.height }}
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
        <p className="room-hint">click the computer, the turntable, or the shelf.</p>
      )}
    </div>
  );
}
