"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Collectible, GenreCount, RoomThemeId } from "@/lib/room";

export type Stats = {
  minutes: number;
  topArtists: { artist: string; minutes: number; plays: number; imageUrl: string | null }[];
  topTracks: { title: string; artist: string; plays: number; albumArtUrl: string | null }[];
  byHour: { hour: number; plays: number }[];
  topGenres: GenreCount[];
  roomTheme: RoomThemeId;
  collectibles: Collectible[];
};

// Stats live in Room and flow to both the in-room preview and the snapped
// panel, so there is one fetch and one source of truth. `refresh` lets Room
// refetch when the computer is opened without clearing visible stats.
export function useStats() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const reqIdRef = useRef(0);

  const refresh = useCallback(() => {
    const id = ++reqIdRef.current;
    fetch("/api/stats")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d && reqIdRef.current === id) setStats(d);
      })
      .catch(() => {})
      .finally(() => {
        if (reqIdRef.current === id) setLoading(false);
      });
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { stats, loading, refresh };
}

// The stats content itself. Rendered twice: small and non-interactive as the
// in-room preview, and full-size crisp in the snapped 1x panel. Identical
// markup so the two never disagree; sizing is done in CSS.
export function StatsScreen({ stats, loading }: { stats: Stats | null; loading: boolean }) {
  const maxArtistMin = stats ? Math.max(1, ...stats.topArtists.map((a) => a.minutes)) : 1;
  const maxTrackPlays = stats ? Math.max(1, ...stats.topTracks.map((t) => t.plays)) : 1;

  return (
    <>
      <h2>your listening</h2>
      {loading && !stats && <p className="muted">booting…</p>}
      {stats && stats.minutes === 0 && (
        <p className="muted">no plays over 30s yet. put a record on.</p>
      )}
      {stats && stats.minutes > 0 && (
        <>
          <div className="crt-metric">
            <span className="crt-num">{stats.minutes}</span> minutes listened
          </div>

          <h3>top artists</h3>
          <ul className="stat-list">
            {stats.topArtists.map((a) => (
              <li key={a.artist} className="stat-row">
                <span className="stat-avatar stat-avatar--round">
                  {a.imageUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={a.imageUrl} alt="" crossOrigin="anonymous" />
                  )}
                </span>
                <span className="stat-body">
                  <span className="stat-name">{a.artist}</span>
                  <span className="stat-bar">
                    <span
                      className="stat-bar-fill"
                      style={{ width: `${(a.minutes / maxArtistMin) * 100}%` }}
                    />
                  </span>
                </span>
                <span className="stat-value">{a.minutes}m</span>
              </li>
            ))}
          </ul>

          <h3>top tracks</h3>
          <ul className="stat-list">
            {stats.topTracks.map((t) => (
              <li key={`${t.title}-${t.artist}`} className="stat-row">
                <span className="stat-avatar">
                  {t.albumArtUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={t.albumArtUrl} alt="" crossOrigin="anonymous" />
                  )}
                </span>
                <span className="stat-body">
                  <span className="stat-name">{t.title}</span>
                  <span className="stat-sub muted">{t.artist}</span>
                  <span className="stat-bar">
                    <span
                      className="stat-bar-fill"
                      style={{ width: `${(t.plays / maxTrackPlays) * 100}%` }}
                    />
                  </span>
                </span>
                <span className="stat-value">
                  {t.plays}
                  {t.plays === 1 ? " play" : " plays"}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}

// In-room hotspot mapped onto the SVG CRT monitor glass (x: 814..1042, y: 336..506
// inside the 1200x750 scene). Exposes `screenRef` for exact 1x panel snapping.
export default function Computer({
  active,
  screenRef,
  stats,
  loading,
}: {
  active: boolean;
  screenRef?: React.Ref<HTMLDivElement>;
  stats: Stats | null;
  loading: boolean;
}) {
  return (
    <div className={`obj-computer ${active ? "is-active" : ""}`}>
      <span className="hotspot-glow hotspot-glow--computer" aria-hidden />
      <div className="crt-screen" ref={screenRef}>
        <div className="crt-content crt-content--preview" aria-hidden>
          <StatsScreen stats={stats} loading={loading} />
        </div>
      </div>
      <span className="hotspot-label" aria-hidden>stats</span>
    </div>
  );
}

export function ComputerPanel({ stats, loading }: { stats: Stats | null; loading: boolean }) {
  return (
    <div className="crt-content">
      <StatsScreen stats={stats} loading={loading} />
    </div>
  );
}
