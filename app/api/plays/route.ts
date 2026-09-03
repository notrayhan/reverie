import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { insertPlay, upsertTrack, upsertUser } from "@/lib/db/plays";

// POST /api/plays  { trackId: string, msPlayed: number }
// Records one listen. Track + artist metadata are fetched SERVER-SIDE with the
// session token, so the client cannot spoof what was played or its genres.
export async function POST(req: Request) {
  const session = (await getServerSession(authOptions)) as
    | { accessToken?: string; spotifyId?: string; user?: { email?: string } }
    | null;

  if (!session?.accessToken) {
    return NextResponse.json({ error: "no session/access token" }, { status: 401 });
  }
  if (!session.spotifyId) {
    // Usually means the session predates the spotifyId field — sign out/in.
    return NextResponse.json(
      { error: "session missing spotifyId — sign out and back in" },
      { status: 401 },
    );
  }

  const body = (await req.json()) as { trackId?: string; msPlayed?: number };
  if (!body.trackId || typeof body.msPlayed !== "number" || body.msPlayed < 0) {
    return NextResponse.json({ error: "invalid body" }, { status: 400 });
  }

  const auth = { Authorization: `Bearer ${session.accessToken}` };

  // Fetch the track (album art, artist, duration).
  const trackRes = await fetch(
    `https://api.spotify.com/v1/tracks/${body.trackId}`,
    { headers: auth },
  );
  if (!trackRes.ok) {
    return NextResponse.json(
      { error: "spotify track fetch failed", status: trackRes.status },
      { status: 502 },
    );
  }
  const track = (await trackRes.json()) as {
    name: string;
    duration_ms: number;
    artists: { id: string; name: string }[];
    album: { name: string; images: { url: string }[] };
  };

  // Fetch the primary artist for genres (tracks carry no genres; artists do).
  let genres: string[] = [];
  const artistId = track.artists[0]?.id;
  if (artistId) {
    const artistRes = await fetch(
      `https://api.spotify.com/v1/artists/${artistId}`,
      { headers: auth },
    );
    if (artistRes.ok) {
      genres = ((await artistRes.json()) as { genres?: string[] }).genres ?? [];
    }
  }

  // Persist: user (first play), track (cache), play (append-only log).
  upsertUser({ id: session.spotifyId, email: session.user?.email });
  upsertTrack({
    id: body.trackId,
    title: track.name,
    artistName: track.artists.map((a) => a.name).join(", "),
    artistId,
    albumName: track.album.name,
    albumArtUrl: track.album.images[0]?.url ?? null,
    durationMs: track.duration_ms,
    genres,
  });
  insertPlay({
    userId: session.spotifyId,
    trackId: body.trackId,
    playedAt: new Date(),
    msPlayed: Math.round(body.msPlayed),
  });

  return NextResponse.json({ ok: true, msPlayed: Math.round(body.msPlayed), genres });
}
