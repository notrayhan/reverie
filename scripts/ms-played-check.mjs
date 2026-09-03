// Self-check for the ms_played polling math (no browser, no Spotify needed).
// Run: node scripts/ms-played-check.mjs
// This mirrors the accumulation logic in app/player.tsx exactly.

const POLL_MS = 1000;
const MAX_TICK_MS = POLL_MS + 700;

// Reduce a sequence of poll samples to ms_played.
// Each sample: { position, paused }. Samples arrive ~POLL_MS apart.
function accumulate(samples) {
  let msPlayed = 0;
  let lastPos = samples.length ? samples[0].position : 0;
  for (const s of samples) {
    if (s.paused) {
      lastPos = s.position;
      continue;
    }
    const delta = s.position - lastPos;
    lastPos = s.position;
    if (delta <= 0) continue; // no progress or backward seek
    msPlayed += Math.min(delta, MAX_TICK_MS);
  }
  return msPlayed;
}

function assert(name, got, want) {
  if (got !== want) {
    console.error(`FAIL ${name}: got ${got}, want ${want}`);
    process.exitCode = 1;
  } else {
    console.log(`ok   ${name} (${got}ms)`);
  }
}

// 1. Steady playback: 5 ticks of ~1000ms each = ~5000ms.
assert(
  "steady playback",
  accumulate([
    { position: 0, paused: false },
    { position: 1000, paused: false },
    { position: 2000, paused: false },
    { position: 3000, paused: false },
    { position: 4000, paused: false },
    { position: 5000, paused: false },
  ]),
  5000,
);

// 2. Pause in the middle: play 2s, pause 3 ticks, resume 2s = 4000ms counted.
assert(
  "pause excluded",
  accumulate([
    { position: 0, paused: false },
    { position: 1000, paused: false },
    { position: 2000, paused: false },
    { position: 2000, paused: true },
    { position: 2000, paused: true },
    { position: 2000, paused: true },
    { position: 3000, paused: false },
    { position: 4000, paused: false },
  ]),
  4000,
);

// 3. Forward seek: play 2s, then jump +60s, then play 2s more.
//    The 60s jump is capped to one tick (1700ms), not counted in full.
//    Counted: 1000+1000 (first 2 ticks) + 1700 (capped jump) + 1000+1000 = 5700.
assert(
  "forward seek capped",
  accumulate([
    { position: 0, paused: false },
    { position: 1000, paused: false },
    { position: 2000, paused: false },
    { position: 62000, paused: false }, // +60s seek -> capped to 1700
    { position: 63000, paused: false },
    { position: 64000, paused: false },
  ]),
  1000 + 1000 + MAX_TICK_MS + 1000 + 1000,
);

// 4. Backward seek: play 2s, jump back to 0, play 1s. Backward delta not counted.
//    Counted: 1000 + 1000 (first) + 0 (backward) + 1000 = 3000.
assert(
  "backward seek not counted",
  accumulate([
    { position: 0, paused: false },
    { position: 1000, paused: false },
    { position: 2000, paused: false },
    { position: 0, paused: false }, // seek back -> delta<=0, ignored
    { position: 1000, paused: false },
  ]),
  3000,
);

if (process.exitCode) console.error("\nSELF-CHECK FAILED");
else console.log("\nall checks passed");
