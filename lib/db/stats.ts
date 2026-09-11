import { and, desc, eq, gt, sql } from "drizzle-orm";
import { db } from "./index";
import { plays, tracks } from "./schema";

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
