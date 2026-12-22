import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { roomState, topArtists, topTracks } from "@/lib/db/stats";

// GET /api/stats — the listening dashboard data as JSON, for the in-room
// computer (a client component that cannot run DB queries directly).
export async function GET() {
  const session = (await getServerSession(authOptions)) as
    | { spotifyId?: string; accessToken?: string }
    | null;
  if (!session?.spotifyId) {
    return NextResponse.json({ error: "not authenticated" }, { status: 401 });
  }
  const uid = session.spotifyId;

  const artists = topArtists(uid, 8);
  const room = roomState(uid);

  // We store no artist image, so fetch it on demand for the top artists in one
  // batched Spotify call (up to 50 ids per request). Images are decorative, so
  // any failure just leaves imageUrl null — never blocks the stats.
  const artistIds = artists.map((a) => a.artistId).filter(Boolean);
  const images = new Map<string, string>();
  if (artistIds.length && session.accessToken) {
    try {
      const res = await fetch(
        `https://api.spotify.com/v1/artists?ids=${artistIds.join(",")}`,
        { headers: { Authorization: `Bearer ${session.accessToken}` } },
      );
      if (res.ok) {
        const data = (await res.json()) as {
          artists: { id: string; images: { url: string }[] }[];
        };
        for (const a of data.artists ?? []) {
          const url = a?.images?.[a.images.length - 1]?.url; // smallest image
          if (a?.id && url) images.set(a.id, url);
        }
      }
    } catch {
      /* decorative — ignore and fall back to no image */
    }
  }

  return NextResponse.json(
    {
      minutes: room.minutes,
      topArtists: artists.map((a) => ({
        artist: a.artist,
        minutes: a.minutes,
        plays: a.plays,
        imageUrl: a.artistId ? images.get(a.artistId) ?? null : null,
      })),
      topTracks: topTracks(uid, 8),
      byHour: room.byHour,
      topGenres: room.topGenres,
      roomTheme: room.roomTheme,
      collectibles: room.collectibles,
    },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
