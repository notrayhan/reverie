// Exercise the REAL db helpers against reverie.db, then clean up.
import { eq } from "drizzle-orm";
import { db } from "../lib/db/index";
import { plays, tracks, users } from "../lib/db/schema";
import { insertPlay, upsertTrack, upsertUser } from "../lib/db/plays";

upsertUser({ id: "verify-user", displayName: "Verify", email: "v@x.com" });
upsertUser({ id: "verify-user", displayName: "Verify", email: "v@x.com" }); // idempotent

upsertTrack({
  id: "verify-track",
  title: "T",
  artistName: "A",
  albumArtUrl: "http://a/1.jpg",
  durationMs: 200000,
  genres: ["shoegaze"],
});
insertPlay({
  userId: "verify-user",
  trackId: "verify-track",
  playedAt: new Date(),
  msPlayed: 123456,
});

const u = db.select().from(users).where(eq(users.id, "verify-user")).all();
const t = db.select().from(tracks).where(eq(tracks.id, "verify-track")).all();
const p = db.select().from(plays).where(eq(plays.userId, "verify-user")).all();

let ok = true;
function check(name: string, cond: boolean) {
  console.log((cond ? "ok   " : "FAIL ") + name);
  if (!cond) ok = false;
}
check("user upsert idempotent (1 row)", u.length === 1);
check("track genres stored as array", JSON.stringify(t[0]?.genres) === '["shoegaze"]');
check("track album art stored", t[0]?.albumArtUrl === "http://a/1.jpg");
check("play ms_played stored exactly", p[0]?.msPlayed === 123456);
check("play linked to track", p[0]?.trackId === "verify-track");

// cleanup
db.delete(plays).where(eq(plays.userId, "verify-user")).run();
db.delete(tracks).where(eq(tracks.id, "verify-track")).run();
db.delete(users).where(eq(users.id, "verify-user")).run();
check(
  "cleaned up",
  db.select().from(plays).where(eq(plays.userId, "verify-user")).all().length === 0,
);

console.log(ok ? "\nall persistence checks passed" : "\nPERSISTENCE CHECK FAILED");
process.exit(ok ? 0 : 1);
