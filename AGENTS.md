# AGENTS.md — reverie

## Overview
`reverie` is a local-first Spotify web player set inside an interactive 3D study-desk bedroom (`Next.js 15`, `React 19`, `TypeScript`, `Three.js` / `@react-three/fiber` v9 / `@react-three/drei` v10, `SQLite` via `better-sqlite3` + `Drizzle ORM`, `NextAuth` v4 Spotify OAuth, `Recharts` on `/dashboard`).

Core idea (inspired by `internetbedroom.com`, made genuinely playable):
- Connect Spotify and play music inside a cozy bedroom where listening time logs every second (ignoring seeks) into an append-only `plays` table.
- Room lighting shifts subtly from the currently playing track's album art (`useArtColors.ts`).
- Room palettes match top stored music genres across 5 themes (`dusk`, `lofi`, `rock`, `hiphop`, `electronic`), defaulting to `dusk`.
- Fixed-slot collectibles unlock automatically from SQL queries over `plays` (no currency, shop, or extra tables). Future collectibles are planned as reskinnable asset finishes (e.g., turntable/CRT/prop color swaps via `ROOM_FINISH` and CSS variables).

## Current Snapshot
- **`main`**: `7279365` (`Merge 3D study desk room revamp into main`), pushed to `origin/main`.
- **Active branch**: `feat/volume-and-lamp` — **has uncommitted, review-fixed changes** across 5 files (`app/Room.tsx`, `app/RoomScene3D.tsx`, `app/globals.css`, `app/usePlayback.ts`, `types/spotify.d.ts`):
  - Brass rotary volume knob on the bookshelf speaker + room-wide scroll-wheel volume control (scroll up = clockwise/louder, active only in room view).
  - Rebuilt articulated brass bell-dome desk lamp with diffuser, bulb, and pull chain.
  - Reviewer fixes already applied (`.room-volume-hud` offset to `bottom: 88px`, hover state refresh/cleanup, `NaN`/disconnect guards in `setVolume`/`getVolume`, accessible range slider focus styling).
  - Status: Ready for user's live eye-check before committing, pushing, and merging into `main`.
- **Not in `main` yet**: `feat/demo-mode` (`REVERIE_DEMO=1` local/public preview mode with sample data) was drafted earlier but never branched or merged.

## Architecture & Key Files
- `app/Room.tsx` — Room shell; dynamically loads `RoomScene3D` (`ssr: false`) with automatic WebGL fallback to `RoomSceneSvg.tsx`; manages focus views (`computer`, `turntable`, `shelf`, `poster`), overlays, and volume HUD.
- `app/RoomScene3D.tsx` — Procedural rounded low-poly 3D study-desk scene, `ROOM_FINISH` palette map, stationary invisible box hitboxes (prevents hover stutter), timed `580ms` cubic ease-out camera glide (`onCameraSettled`), `768x512` (`3:2`) canvas CRT preview matched to DOM `StatsScreen` margin-collapse & `1.4` line-height, real Spotify textures on wall sleeves and taped top-artist poster, 6 fixed-slot collectibles, spinning vinyl, floating 3D notes, and speaker volume knob.
- `app/RoomSceneSvg.tsx` — 2D eye-level vector SVG fallback room driven by reskinnable CSS variables.
- `app/usePlayback.ts` — Spotify Web Playback SDK hook: reads refreshed OAuth token through a ref, initializes SDK only on `hasToken` changes (survives 1-hour token refresh), reuses `window.Spotify.Player` on remount, disconnects on unmount, prevents duplicate play flushes, detects end-of-track repeat loops, exposes `transferHere`, `playUri`, and `setVolume`.
- `app/useArtColors.ts` — Zero-dependency offscreen `<canvas>` sampler extracting dominant colors from album art. All Spotify `<img>` elements must keep `crossOrigin="anonymous"` so cached art never taints canvas reads.
- `app/objects/{Computer,Turntable,Shelf,Collectibles}.tsx` — Sharp 1× React overlay panels (mounted only after camera settles) and SVG collectibles.
- `lib/room.ts` — 5 genre themes and 6 collectible definitions/unlock queries.
- `lib/db/{index,schema,plays,stats}.ts` — SQLite DB (`reverie.db`, gitignored). `upsertTrack` preserves cached `genres` and `albumArtUrl` if a later Spotify fetch returns empty values. `playlists` and `playlistTracks` tables exist in schema but are unused so far.
- `scripts/{ms-played-check.mjs,persist-check.ts,room-check.ts}` — Deterministic self-checks.

## Settled Design & Platform Decisions
- **No AI-generated raster room images**: Explicitly rejected. Keep procedural rounded low-poly 3D (plus SVG fallback) paired with real Spotify album covers/artist photos so future color reskins stay one-token swaps.
- **Guided camera + flush CRT transition**: Subtle mouse parallax and click-to-zoom only (no free orbit). React stats overlay sits flush at `16.02% / 13.75% / 67.96% / 72.49%` and fades in (`180ms`) only after the `580ms` camera glide settles so text never jumps or blurs.
- **Spotify API constraints**:
  - Spotify Personal Tier (formerly Dev Mode) caps access at the app owner + 5 allowlisted accounts, requires Spotify Premium for Web Playback SDK, and blocks `audio-features`, `audio-analysis`, `recommendations`, `related-artists`, and bulk `/v1/artists?ids=`.
  - Single-artist calls frequently return `genres: []` (e.g. Nujabes), so `dusk` must always work well as the fallback theme.
  - Redirect URI must be `http://127.0.0.1:3000/api/auth/callback/spotify`. Always open `http://127.0.0.1:3000/` (not `localhost:3000`).
- **Hosting / Desktop notes (future, not started)**:
  - Local SQLite does not persist on serverless hosts like Vercel. Free hosting path: Vercel Hobby + Turso Free (`drizzle-orm/libsql`) or Fly.io with a persistent volume (or static read-only `REVERIE_DEMO=1` on Vercel).
  - Public multi-user Spotify login requires Spotify Business Tier (registered business + KYB).
  - Desktop packaging (Tauri/Electron) faces Widevine DRM limits on macOS/Linux unless driving Spotify Connect; never embed `SPOTIFY_CLIENT_SECRET` in a distributed binary (requires OAuth PKCE).

## Commands & Verification
```bash
npm run dev                                                    # serve at http://127.0.0.1:3000/
npm run typecheck                                              # TypeScript check
node scripts/ms-played-check.mjs                               # listening-time / seek check
node --loader @esbuild-kit/esm-loader scripts/room-check.ts    # theme & collectible checks
node --loader @esbuild-kit/esm-loader scripts/persist-check.ts # SQLite persistence check
npm run build                                                  # production build (restart dev server after)
```
Known harmless dev warnings: `@react-three/fiber` v9 with `three` logs `THREE.Clock` deprecated and `PCFSoftShadowMap` messages; `/favicon.ico` logs a 404.

## Open & Upcoming Items
1. Finish user review of `feat/volume-and-lamp`, then commit, push, and merge into `main` (optionally widen album-art lighting to ambient/wall lights if requested).
2. Minor non-blocking cleanups: unused `screenRef` prop in `app/objects/Computer.tsx`, unused `topGenres()` export in `lib/db/stats.ts`, `floor` slot / `Window plant` comment for `desk plant`, and ignored boolean return from `playUri` on wall sleeves/shelf results.
3. Next feature candidates: `REVERIE_DEMO=1` public demo mode, reskinnable turntable/CRT/prop color collectibles, playlists in shelf + reorderable queue on turntable, or a secondary stats source (e.g., Last.fm).

## Workflow & Guardrails
- **Git hygiene (strict)**: One feature per branch. Run automated checks + `npm run build` + a read-only code review pass, then **hand off to the user before committing or merging**. Match existing concise imperative commit style (`notrayhan <rayhan.irfan@gmail.com>`).
- **Secrets & privacy**: Never commit `.env.local` or `reverie.db*`. Stage files explicitly by name and inspect `git diff --cached` before committing.
- **Preferred skills**: `ponytail` (full), `simple-english`, `grilling` / `grill-me` (for design decisions), `impeccable` (for UI craft).
- **Local Ollama MCP delegation**:
  - Delegate high-input/low-output mechanical chores (log summaries, diff summaries, regex, boilerplate, commit messages) to the local `ollama` MCP tool `ask_local`.
  - When analyzing a local file or log, pass `input_path` so the raw file never enters cloud context.
  - Use `model="qwen"` for fast mechanical tasks and `model="gemma"` for heavier single-file reasoning or explanations.
  - Leave `think=False` unless a reasoning task genuinely benefits from chain-of-thought output.
  - Keep multi-file edits, architecture decisions, and final debugging in the cloud model.
