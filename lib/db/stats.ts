import { and, desc, eq, gt, sql } from "drizzle-orm";
import { db } from "./index";
import { plays, tracks } from "./schema";
import { computeCollectibles, pickRoomTheme, type GenreCount } from "../room";

// "A play" is a query decision, not a stored one (Q14): count only listens over
// 30s. Change this one constant to redefine every metric — no data migration.
const PLAY_THRESHOLD_MS = 30000;

const isRealPlay = (userId: string) =>
  and(eq(plays.userId, userId), gt(plays.msPlayed, PLAY_THRESHOLD_MS));

// Total minutes listened (real plays only).
export function totalMinutes(userId: string): number {
  const row = db
    .select({ ms: sql<number>`coalesce(sum(${plays.msPlayed}), 0)` })
    .from(plays)
    .where(isRealPlay(userId))
    .get();
  return Math.round((row?.ms ?? 0) / 60000);
}

// Top artists by real listening time.
export function topArtists(userId: string, limit = 10) {
  return db
    .select({
      artist: tracks.artistName,
      artistId: sql<string>`max(${tracks.artistId})`,
      minutes: sql<number>`round(sum(${plays.msPlayed}) / 60000.0, 1)`,
      plays: sql<number>`count(*)`,
    })
    .from(plays)
    .innerJoin(tracks, eq(tracks.id, plays.trackId))
    .where(isRealPlay(userId))
    .groupBy(tracks.artistName)
    .orderBy(desc(sql`sum(${plays.msPlayed})`))
    .limit(limit)
    .all();
}

// Top tracks by play count.
export function topTracks(userId: string, limit = 10) {
  return db
    .select({
      id: tracks.id,
      title: tracks.title,
      artist: tracks.artistName,
      albumArtUrl: tracks.albumArtUrl,
      plays: sql<number>`count(*)`,
      minutes: sql<number>`round(sum(${plays.msPlayed}) / 60000.0, 1)`,
    })
    .from(plays)
    .innerJoin(tracks, eq(tracks.id, plays.trackId))
    .where(isRealPlay(userId))
    .groupBy(plays.trackId)
    .orderBy(desc(sql`count(*)`))
    .limit(limit)
    .all();
}

// Plays per hour of day (0-23) — the "you listen most at 11pm" heatmap.
// SQLite: played_at is a unix timestamp; strftime('%H', ...,'unixepoch','localtime').
export function playsByHour(userId: string): { hour: number; plays: number }[] {
  const rows = db
    .select({
      hour: sql<string>`strftime('%H', ${plays.playedAt}, 'unixepoch', 'localtime')`,
      plays: sql<number>`count(*)`,
    })
    .from(plays)
    .where(isRealPlay(userId))
    .groupBy(sql`1`)
    .all();

  // Fill all 24 hours so the chart has no gaps.
  const byHour = new Map(rows.map((r) => [Number(r.hour), r.plays]));
  return Array.from({ length: 24 }, (_, h) => ({ hour: h, plays: byHour.get(h) ?? 0 }));
}

// Aggregate artist genres from real plays in JS to stay portable across SQLite builds.
function allGenreRows(userId: string) {
  return db
    .select({
      genres: tracks.genres,
      msPlayed: plays.msPlayed,
    })
    .from(plays)
    .innerJoin(tracks, eq(tracks.id, plays.trackId))
    .where(isRealPlay(userId))
    .all();
}

function aggregateGenres(rows: { genres: string[] | null; msPlayed: number }[]): GenreCount[] {
  const counts = new Map<string, { plays: number; ms: number }>();
  for (const row of rows) {
    // Deduplicate tags on a single track so one play counts at most once per genre.
    const unique = new Set(
      (row.genres ?? []).map((raw) => raw.trim().toLowerCase()).filter(Boolean),
    );
    for (const genre of unique) {
      const cur = counts.get(genre) ?? { plays: 0, ms: 0 };
      cur.plays += 1;
      cur.ms += row.msPlayed;
      counts.set(genre, cur);
    }
  }

  return Array.from(counts.entries())
    .map(([genre, v]) => ({
      genre,
      plays: v.plays,
      minutes: Math.round((v.ms / 60000) * 10) / 10,
    }))
    .sort((a, b) => b.minutes - a.minutes || b.plays - a.plays);
}

export function topGenres(userId: string, limit = 8): GenreCount[] {
  return aggregateGenres(allGenreRows(userId)).slice(0, limit);
}

export function roomState(userId: string) {
  const minutes = totalMinutes(userId);
  const byHour = playsByHour(userId);
  const nightPlays = byHour
    .filter((h) => h.hour >= 23 || h.hour < 5)
    .reduce((sum, h) => sum + h.plays, 0);
  const rows = allGenreRows(userId);
  const allGenres = aggregateGenres(rows);
  const bestGenre = allGenres.reduce<{ genre: string; plays: number } | null>(
    (best, g) => (!best || g.plays > best.plays ? { genre: g.genre, plays: g.plays } : best),
    null,
  );

  return {
    minutes,
    byHour,
    topGenres: allGenres.slice(0, 8),
    roomTheme: pickRoomTheme(
      rows.map((r) => ({ genres: r.genres ?? [], msPlayed: r.msPlayed })),
    ),
    collectibles: computeCollectibles({
      minutes,
      nightPlays,
      topGenre: bestGenre,
    }),
  };
}
