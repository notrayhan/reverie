# reverie

reverie turns your Spotify listening into a cozy bedroom web app. The room is the player interface. You click objects in the room to use them:

- The turntable shows what is playing, with playback controls and a button to move audio to this tab.
- The shelf lets you search for songs on Spotify and start playback.
- The computer shows your listening stats and top artists and tracks.

reverie logs each listen with the time you actually heard, building a local listening history in SQLite. It does not stream audio itself. Audio plays through Spotify's official Web Playback SDK in your browser.

## Requirements

- Node.js 20 or later.
- A Spotify Premium account (required by the Web Playback SDK).
- A free app from the [Spotify Developer Dashboard](https://developer.spotify.com/dashboard).

## Setup

1. In your Spotify app settings, add this exact redirect URI:
   `http://127.0.0.1:3000/api/auth/callback/spotify`
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy `.env.local.example` to `.env.local`, then fill in your Spotify Client ID, Client Secret, and a random `NEXTAUTH_SECRET` (`openssl rand -base64 32`).
4. Create the local database:
   ```bash
   npm run db:migrate
   ```
5. Start the dev server:
   ```bash
   npm run dev
   ```
6. Open `http://127.0.0.1:3000` in your browser and sign in with Spotify. Use `127.0.0.1`, not `localhost`, so it matches the redirect URI.

## Scripts

- `npm run dev`: start the local development server.
- `npm run build`: build the production app.
- `npm run typecheck`: check TypeScript types.
- `npm run db:generate`: generate a database migration from schema changes.
- `npm run db:migrate`: apply migrations to `reverie.db`.

## Tech stack

Next.js (App Router), TypeScript, SQLite with Drizzle ORM, NextAuth for Spotify sign-in, and the Spotify Web Playback SDK.

## Privacy

Your Spotify credentials and `reverie.db` stay on your machine and are listed in `.gitignore`.
