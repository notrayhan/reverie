import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";

// GET /api/search?q=...  -> up to 20 track results.
// Proxies Spotify search server-side so the access token stays off the client.
export async function GET(req: Request) {
  const session = (await getServerSession(authOptions)) as
    | { accessToken?: string }
    | null;
  if (!session?.accessToken) {
    return NextResponse.json({ error: "not authenticated" }, { status: 401 });
  }

  const q = new URL(req.url).searchParams.get("q")?.trim();
  if (!q) return NextResponse.json({ tracks: [] });

  const params = new URLSearchParams({
    q,
    type: "track",
    // Spotify rejects limit=20 here with "Invalid limit" (reproduced); 10 works.
    limit: "10",
  });
  const url = `https://api.spotify.com/v1/search?${params.toString()}`;
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${session.accessToken}` },
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    console.error("Spotify search failed", res.status, detail);
    // A 401 from Spotify means the access token expired — tell the client to
    // re-authenticate rather than returning an opaque 502.
    if (res.status === 401) {
      return NextResponse.json(
        { error: "Spotify token expired — sign out and back in" },
        { status: 401 },
      );
    }
    return NextResponse.json(
      { error: `spotify search failed (${res.status})`, spotifyStatus: res.status, detail },
      { status: 502 },
    );
  }

  const data = (await res.json()) as {
    tracks: {
      items: {
        id: string;
        uri: string;
        name: string;
        artists: { name: string }[];
        album: { images: { url: string }[] };
      }[];
    };
  };

  // Return only what the UI needs.
  const tracks = data.tracks.items.map((t) => ({
    id: t.id,
    uri: t.uri,
    name: t.name,
    artist: t.artists.map((a) => a.name).join(", "),
    artUrl: t.album.images[t.album.images.length - 1]?.url ?? null, // smallest
  }));

  return NextResponse.json({ tracks });
}
