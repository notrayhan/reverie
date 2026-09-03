"use client";

import { useEffect, useState } from "react";
import HourChart from "../dashboard/HourChart";

type Stats = {
  minutes: number;
  topArtists: { artist: string; minutes: number }[];
  topTracks: { title: string; artist: string; plays: number }[];
  byHour: { hour: number; plays: number }[];
};

export default function Computer({ active }: { active: boolean }) {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(false);

  // Load stats when the computer is opened (and refresh each open, so it
  // reflects plays since last time).
  useEffect(() => {
    if (!active) return;
    setLoading(true);
    fetch("/api/stats")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setStats(d))
      .finally(() => setLoading(false));
  }, [active]);

  return (
    <div className={`obj-computer ${active ? "is-active" : ""}`}>
      {/* the CRT monitor shell — always visible in the room */}
      <div className="crt">
        <div className="crt-screen">
          {!active && <span className="crt-idle">stats</span>}

          {active && (
            <div className="crt-content" onClick={(e) => e.stopPropagation()}>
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
                  <h3 style={{ marginTop: "0.6em" }}>when you listen</h3>
                  <HourChart data={stats.byHour} height={110} compact />
                  <div className="crt-cols">
                    <section>
                      <h3>top artists</h3>
                      <ol>
                        {stats.topArtists.map((a) => (
                          <li key={a.artist}>
                            <span>{a.artist}</span>
                            <span className="muted">{a.minutes}m</span>
                          </li>
                        ))}
                      </ol>
                    </section>
                    <section>
                      <h3>top tracks</h3>
                      <ol>
                        {stats.topTracks.map((t) => (
                          <li key={`${t.title}-${t.artist}`}>
                            <span>{t.title}</span>
                            <span className="muted">{t.plays}</span>
                          </li>
                        ))}
                      </ol>
                    </section>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
        <div className="crt-base" aria-hidden />
      </div>
    </div>
  );
}
