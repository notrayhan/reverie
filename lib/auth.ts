import type { AuthOptions } from "next-auth";
import SpotifyProvider from "next-auth/providers/spotify";

// Scopes the prototype needs:
// - streaming: required by the Web Playback SDK (Premium only)
// - user-read-email, user-read-private: identity + Premium product check
// - user-top-read: /me/top/tracks and /me/top/artists
// - user-read-recently-played: /me/player/recently-played
// - user-read-playback-state, user-modify-playback-state: control the SDK player
const SCOPES = [
  "streaming",
  "user-read-email",
  "user-read-private",
  "user-top-read",
  "user-read-recently-played",
  "user-read-playback-state",
  "user-modify-playback-state",
].join(" ");

const SPOTIFY_AUTHORIZATION = `https://accounts.spotify.com/authorize?scope=${encodeURIComponent(
  SCOPES,
)}`;

// Exchange the refresh token for a fresh access token when the old one expires.
async function refreshAccessToken(token: Record<string, unknown>) {
  try {
    const basic = Buffer.from(
      `${process.env.SPOTIFY_CLIENT_ID}:${process.env.SPOTIFY_CLIENT_SECRET}`,
    ).toString("base64");

    const response = await fetch("https://accounts.spotify.com/api/token", {
      method: "POST",
      headers: {
        Authorization: `Basic ${basic}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        grant_type: "refresh_token",
        refresh_token: token.refreshToken as string,
      }),
    });

    const refreshed = await response.json();
    if (!response.ok) throw refreshed;

    return {
      ...token,
      accessToken: refreshed.access_token,
      // Spotify returns expires_in seconds; store an absolute expiry in ms.
      accessTokenExpires: Date.now() + refreshed.expires_in * 1000,
      // Spotify may or may not return a new refresh token; keep the old one if not.
      refreshToken: refreshed.refresh_token ?? token.refreshToken,
    };
  } catch (error) {
    console.error("Failed to refresh Spotify access token", error);
    return { ...token, error: "RefreshAccessTokenError" };
  }
}

export const authOptions: AuthOptions = {
  providers: [
    SpotifyProvider({
      clientId: process.env.SPOTIFY_CLIENT_ID as string,
      clientSecret: process.env.SPOTIFY_CLIENT_SECRET as string,
      authorization: SPOTIFY_AUTHORIZATION,
    }),
  ],
  callbacks: {
    async jwt({ token, account, profile }) {
      // First sign-in: persist the tokens and the Spotify identity onto the JWT.
      if (account) {
        const p = profile as
          | { id?: string; display_name?: string; email?: string }
          | undefined;
        return {
          ...token,
          accessToken: account.access_token,
          refreshToken: account.refresh_token,
          accessTokenExpires: (account.expires_at as number) * 1000,
          spotifyId: p?.id,
          displayName: p?.display_name,
          email: p?.email,
        };
      }

      // Token still valid: return it as-is.
      if (
        token.accessTokenExpires &&
        Date.now() < (token.accessTokenExpires as number)
      ) {
        return token;
      }

      // Token expired: refresh it.
      return refreshAccessToken(token);
    },
    async session({ session, token }) {
      // Expose the access token and Spotify identity to the app.
      const s = session as unknown as Record<string, unknown>;
      s.accessToken = token.accessToken;
      s.spotifyId = token.spotifyId;
      s.error = token.error;
      return session;
    },
  },
};
