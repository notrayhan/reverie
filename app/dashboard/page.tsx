import { getServerSession } from "next-auth";
import Link from "next/link";
import { authOptions } from "@/lib/auth";
import {
  playsByHour,
  topArtists,
  topTracks,
  totalMinutes,
} from "@/lib/db/stats";
import HourChart from "./HourChart";

// Server Component: fetches session + runs stats queries on the server, so the
// DB is never touched from the client. Only the chart is a client component.
export default async function Dashboard() {
  const session = (await getServerSession(authOptions)) as
    | { spotifyId?: string; user?: { name?: string } }
    | null;

  if (!session?.spotifyId) {
    return (
      <main className="reverie-main">
        <h1>Your room stats</h1>
        <p style={{ color: "var(--ink-soft)" }}>
          Come in on the <Link href="/">home page</Link> to see your listening.
        </p>
      </main>
    );
  }

  const uid = session.spotifyId;
  const minutes = totalMinutes(uid);
  const artists = topArtists(uid, 10);
  const trackList = topTracks(uid, 10);
  const hours = playsByHour(uid);

  return (
    <main className="reverie-main">
      <p>
        <Link href="/">← back to the room</Link>
      </p>
      <h1>Your listening</h1>

      {minutes === 0 ? (
        <p style={{ color: "var(--ink-soft)" }}>
          No plays over 30 seconds yet. Put a record on, then come back.
        </p>
      ) : (
        <>
          <div style={card}>
            <div
              style={{
                fontFamily: "var(--font-display)",
                fontSize: "3rem",
                fontWeight: 600,
                color: "var(--lamp)",
                lineHeight: 1,
              }}
            >
              {minutes}
            </div>
            <div style={{ color: "var(--ink-soft)" }}>minutes listened (plays over 30s)</div>
          </div>

          <h2>Listening by hour</h2>
          <div style={card}>
            <HourChart data={hours} />
          </div>

          <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
            <section style={{ flex: 1, minWidth: 280 }}>
              <h2>Top artists</h2>
              <ol style={list}>
                {artists.map((a) => (
                  <li key={a.artist} style={row}>
                    <span>{a.artist}</span>
                    <span style={{ opacity: 0.7 }}>{a.minutes} min</span>
                  </li>
                ))}
              </ol>
            </section>

            <section style={{ flex: 1, minWidth: 280 }}>
              <h2>Top tracks</h2>
              <ol style={list}>
                {trackList.map((t) => (
                  <li key={`${t.title}-${t.artist}`} style={row}>
                    <span>
                      {t.title}
                      <br />
                      <span style={{ opacity: 0.6, fontSize: "0.85rem" }}>
                        {t.artist}
                      </span>
                    </span>
                    <span style={{ opacity: 0.7 }}>
                      {t.plays} {t.plays === 1 ? "play" : "plays"}
                    </span>
                  </li>
                ))}
              </ol>
            </section>
          </div>
        </>
      )}
    </main>
  );
}

const card: React.CSSProperties = {
  background: "var(--surface)",
  border: "1px solid var(--line)",
  borderRadius: "var(--radius)",
  padding: 20,
  marginBottom: 24,
  boxShadow: "var(--shadow-sm)",
};
const list: React.CSSProperties = { listStyle: "none", padding: 0, margin: 0 };
const row: React.CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  gap: 12,
  padding: "0.5rem 0",
  borderBottom: "1px solid var(--line)",
};
