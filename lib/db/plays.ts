import { db } from "./index";
import { plays, tracks, users } from "./schema";

// Upsert the signed-in user. First play creates the row; later plays are no-ops
// on conflict. Keeps identity in one place (Q9: Spotify id is the identity).
export function upsertUser(u: {
  id: string;
  displayName?: string | null;
  email?: string | null;
}) {
  db.insert(users)
    .values({ id: u.id, displayName: u.displayName, email: u.email })
    .onConflictDoNothing()
    .run();
}

// Upsert the track into the catalog cache. Metadata (album art, genres) may
// change, so on conflict we refresh it. This is the room's data source (Q18).
export function upsertTrack(t: {
  id: string;
  title: string;
  artistName: string;
  artistId?: string | null;
  albumName?: string | null;
  albumArtUrl?: string | null;
  durationMs?: number | null;
  genres?: string[];
}) {
  const nextGenres = t.genres ?? [];
  const updateFields = {
    updatedAt: new Date(),
    // Preserve previously cached metadata when a later fetch omits it.
    ...(t.albumArtUrl ? { albumArtUrl: t.albumArtUrl } : {}),
    ...(nextGenres.length > 0 ? { genres: nextGenres } : {}),
  };

  db.insert(tracks)
    .values({
      id: t.id,
      title: t.title,
      artistName: t.artistName,
      artistId: t.artistId,
      albumName: t.albumName,
      albumArtUrl: t.albumArtUrl,
      durationMs: t.durationMs,
      genres: nextGenres,
      updatedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: tracks.id,
      set: updateFields,
    })
    .run();
}

// Insert one immutable play record. This is the append-only log (Q14).
export function insertPlay(p: {
  userId: string;
  trackId: string;
  playedAt: Date;
  msPlayed: number;
}) {
  db.insert(plays)
    .values({
      userId: p.userId,
      trackId: p.trackId,
      playedAt: p.playedAt,
      msPlayed: p.msPlayed,
    })
    .run();
}
