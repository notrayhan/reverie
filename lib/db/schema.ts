import { sql } from "drizzle-orm";
import {
  integer,
  primaryKey,
  sqliteTable,
  text,
} from "drizzle-orm/sqlite-core";

// ---------------------------------------------------------------------------
// Reverie v0 schema (SQLite via Drizzle).
//
// Design principles (from the design session):
//   - `play` is the one irreplaceable asset: append-only, immutable, one row
//     per listen, carrying ms_played (Q14). Every stat and every future room
//     unlock is a QUERY over this table, never a stored aggregate.
//   - `track` is a CACHE of catalog metadata (title, artist, album art,
//     genres). Logged once, reused by every play. Keeps the log small and lets
//     metadata update without rewriting history.
//   - Room fields (genres, album_art_url) live on `track`, captured at log
//     time, so the v1 "room" can be built retroactively from existing data
//     with no v0 room tables. (Q18)
//   - `source` is present everywhere but hardcoded "spotify" in v0, so adding
//     Apple Music in v1 needs no migration. (Q6)
// ---------------------------------------------------------------------------

// Identity = Spotify account (Q9). id is the Spotify user id.
export const users = sqliteTable("users", {
  id: text("id").primaryKey(), // Spotify user id
  displayName: text("display_name"),
  email: text("email"),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
});

// Catalog cache. One row per unique track we have ever seen.
export const tracks = sqliteTable("tracks", {
  id: text("id").primaryKey(), // Spotify track id
  source: text("source").notNull().default("spotify"),
  title: text("title").notNull(),
  artistName: text("artist_name").notNull(),
  artistId: text("artist_id"),
  albumName: text("album_name"),
  albumArtUrl: text("album_art_url"), // room palette source (Q18)
  durationMs: integer("duration_ms"),
  // Artist genres as a JSON string array. Drives mood buckets for room
  // unlocks. JSON, not a join table, is fine at this scale.
  // ponytail: genres as JSON text; upgrade to a join table only if we ever
  // need to query "all tracks in genre X" at scale.
  genres: text("genres", { mode: "json" }).$type<string[]>().default([]),
  updatedAt: integer("updated_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
});

// THE LOG. Append-only. One row = one listen. Never mutated. (Q14)
export const plays = sqliteTable("plays", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: text("user_id")
    .notNull()
    .references(() => users.id),
  trackId: text("track_id")
    .notNull()
    .references(() => tracks.id),
  source: text("source").notNull().default("spotify"),
  playedAt: integer("played_at", { mode: "timestamp" }).notNull(),
  // Actual milliseconds heard. "What counts as a play" stays a QUERY filter
  // (e.g. ms_played > 30000), never baked into the data. (Q14)
  msPlayed: integer("ms_played").notNull(),
});

// Reverie-native playlists (Q10 option D). Not synced to Spotify in v0.
export const playlists = sqliteTable("playlists", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: text("user_id")
    .notNull()
    .references(() => users.id),
  name: text("name").notNull(),
  description: text("description"),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
});

// Ordered tracks within a playlist. `position` gives explicit order (Q10/C).
// `metadata` is reserved for future per-track tags/notes/mood — so v0.5 tags
// need no migration.
export const playlistTracks = sqliteTable(
  "playlist_tracks",
  {
    playlistId: integer("playlist_id")
      .notNull()
      .references(() => playlists.id),
    trackId: text("track_id")
      .notNull()
      .references(() => tracks.id),
    position: integer("position").notNull(),
    metadata: text("metadata", { mode: "json" }).$type<Record<string, unknown>>(),
  },
  (t) => ({
    pk: primaryKey({ columns: [t.playlistId, t.trackId] }),
  }),
);
