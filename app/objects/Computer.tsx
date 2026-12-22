"use client";

import { useCallback, useEffect, useState } from "react";

type Stats = {
  minutes: number;
  topArtists: { artist: string; minutes: number; plays: number; imageUrl: string | null }[];
  topTracks: { title: string; artist: string; plays: number; albumArtUrl: string | null }[];
  byHour: { hour: number; plays: number }[];
};

// Stats live in Room and flow to both the in-room preview and the snapped
// panel, so there is one fetch and one source of truth. `refresh` lets Room
// refetch when the computer is opened.
export function useStats() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(() => {
    setLoading(true);
    fetch("/api/stats")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setStats(d))
      .finally(() => setLoading(false));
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
      {loading && <p className="muted">booting…</p>}
      {!loading && stats && stats.minutes === 0 && (
        <p className="muted">no plays over 30s yet. put a record on.</p>
      )}
      {!loading && stats && stats.minutes > 0 && (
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

// In-room art: the CRT monitor shell, always visible. The screen always shows
// the stats as a small, non-interactive preview. `screenRef` points at the
// real screen element so Room can measure where the zoomed screen lands and
// snap the crisp 1x panel onto it.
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
      <div className="crt">
        <div className="crt-screen" ref={screenRef}>
          {/* preview: always on, decorative, never captures clicks */}
          <div className="crt-content crt-content--preview" aria-hidden>
            <StatsScreen stats={stats} loading={loading} />
          </div>
        </div>
        <div className="crt-base" aria-hidden />
      </div>
    </div>
  );
}

// Panel: the crisp, interactable stats. Renders in the 1x overlay, snapped onto
// the CRT screen rect by Room.
export function ComputerPanel({ stats, loading }: { stats: Stats | null; loading: boolean }) {
  return (
    <div className="crt-content">
      <StatsScreen stats={stats} loading={loading} />
    </div>
  );
}
