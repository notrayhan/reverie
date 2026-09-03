# Reverie

A web app that turns your Spotify listening into a cozy, explorable bedroom. The room is the interface. You zoom into objects to use the app:

- The **computer** shows your listening stats.
- The **turntable** shows what is playing, with play, pause, and skip controls.
- The **shelf** lets you search for songs and play them.

Reverie also records every play with the time you actually listened. Over time, this builds a deep listening history that the Spotify API does not give you.

## How it works

Reverie does not stream audio itself. It controls Spotify's official player in your browser through the Web Playback SDK. The audio comes from Spotify. Reverie is the remote control and the room around it.

Reverie measures listening time by sampling the player position about once a second. A normal sample adds about one second. A large jump is a seek, and Reverie caps it so the skipped part does not count. This method is accurate and is verified in `scripts/ms-played-check.mjs`.

## Requirements

- Node.js 20 or later.
- A **Spotify Premium** account. The Web Playback SDK does not work on free accounts.
- A Spotify developer app (free). You create this in the next step.

## Setup

1. Create a Spotify app at the [Spotify developer dashboard](https://developer.spotify.com/dashboard). Copy the **Client ID** and **Client Secret**.
2. In that app's settings, add this exact redirect URI:
   ```
   http://127.0.0.1:3000/api/auth/callback/spotify
   ```
   Use `127.0.0.1`, not `localhost`. Spotify rejects `localhost` as insecure, and the address must match.
3. Install the dependencies:
   ```bash
   npm install
   ```
4. Copy the environment template:
   ```bash
   cp .env.local.example .env.local
   ```
5. Open `.env.local` and fill in the four values. Generate `NEXTAUTH_SECRET` with:
   ```bash
   openssl rand -base64 32
   ```
6. Create the database:
   ```bash
   npm run db:migrate
   ```

## Run

1. Start the development server:
   ```bash
   npm run dev
   ```
2. Open `http://127.0.0.1:3000` in your browser. Use the `127.0.0.1` form, not `localhost`, so it matches the redirect URI.
3. Sign in with Spotify.
4. Click an object in the room to use it.

CAUTION: If playback is silent, click "Transfer playback here" once. This moves Spotify's audio to the browser tab.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the development server. |
| `npm run build` | Build the production app. |
| `npm run typecheck` | Check types without a build. |
| `npm run db:generate` | Generate a new migration from the schema. |
| `npm run db:migrate` | Apply migrations to the database. |

## Stack

- **Next.js** (App Router) with TypeScript.
- **SQLite** with the **Drizzle** ORM. The database is one file, `reverie.db`.
- **NextAuth** for Spotify sign-in.
- **Recharts** for the stats chart.
- Spotify **Web Playback SDK** for playback.

## Data model

- `plays` is an append-only log. Each row is one listen, with `ms_played`. Reverie never changes a play row.
- "What counts as a play" is a query filter, not a stored value. The stats count plays over 30 seconds. To change this rule, you change one constant in `lib/db/stats.ts`. No data migration is needed.
- `tracks` caches song metadata (title, artist, album art, genres). Reverie logs it once and reuses it.
- `playlists` and `playlist_tracks` hold Reverie-native playlists.

## Limitations

- Reverie records only the music that plays through Reverie. Music played in the Spotify app directly is not counted.
- Spotify has no genre data for some niche artists, so the genre field can be empty for those tracks.
- The app is built for desktop first.

## Not yet built

- Playlists in the shelf.
- A reorderable play queue on the turntable.
- Apple Music and YouTube as additional sources.

## Privacy

Your Spotify secret and tokens stay on your machine. They live in `.env.local`, which is git-ignored. Reverie does not send your data to any third party.
