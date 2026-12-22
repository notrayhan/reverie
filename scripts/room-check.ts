// Self-check for room theme matching and collectible unlock rules.
// Run: node --loader @esbuild-kit/esm-loader scripts/room-check.ts
import { computeCollectibles, pickRoomTheme } from "../lib/room";

function assert(name: string, got: unknown, want: unknown) {
  if (got !== want) {
    console.error(`FAIL ${name}: got ${String(got)}, want ${String(want)}`);
    process.exitCode = 1;
  } else {
    console.log(`ok   ${name} (${String(got)})`);
  }
}

assert("empty genres fall back to dusk", pickRoomTheme([]), "dusk");
assert("unknown genres fall back to dusk", pickRoomTheme([{ genres: ["polka"], msPlayed: 300000 }]), "dusk");
assert(
  "substring false positives fall back to dusk",
  pickRoomTheme([{ genres: ["waltz", "demo", "tremolo"], msPlayed: 300000 }]),
  "dusk",
);
assert(
  "dream pop matches rock, not electronic",
  pickRoomTheme([{ genres: ["dream pop"], msPlayed: 300000 }]),
  "rock",
);
assert(
  "multi-genre track counts once per theme",
  pickRoomTheme([
    { genres: ["shoegaze", "indie rock", "alternative"], msPlayed: 60000 },
    { genres: ["lo-fi"], msPlayed: 120000 },
  ]),
  "lofi",
);
assert(
  "electronic theme matches synthwave",
  pickRoomTheme([{ genres: ["synthwave"], msPlayed: 180000 }]),
  "electronic",
);

const exact = computeCollectibles({
  minutes: 300,
  nightPlays: 3,
  topGenre: { genre: "shoegaze", plays: 10 },
});
const exactMap = new Map(exact.map((i) => [i.id, i]));
assert("6 collectibles returned", exact.length, 6);
assert("15m unlocked", exactMap.get("first-spin")?.unlocked, true);
assert("60m unlocked", exactMap.get("hour-club")?.unlocked, true);
assert("300m unlocked", exactMap.get("deep-listener")?.unlocked, true);
assert("1200m locked at 300m", exactMap.get("archivist")?.unlocked, false);
assert("night owl unlocked at 3", exactMap.get("night-owl")?.unlocked, true);
assert("genre devotee unlocked at 10", exactMap.get("genre-devotee")?.unlocked, true);
assert("genre devotee carries detail", exactMap.get("genre-devotee")?.detail, "shoegaze");

const justBelow = computeCollectibles({
  minutes: 14,
  nightPlays: 2,
  topGenre: { genre: "jazz", plays: 9 },
});
const belowMap = new Map(justBelow.map((i) => [i.id, i]));
assert("14m still locked", belowMap.get("first-spin")?.unlocked, false);
assert("2 night plays still locked", belowMap.get("night-owl")?.unlocked, false);
assert("9 genre plays still locked", belowMap.get("genre-devotee")?.unlocked, false);

if (process.exitCode) console.error("\nROOM CHECK FAILED");
else console.log("\nall room checks passed");
