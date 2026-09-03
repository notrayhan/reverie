import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { playsByHour, topArtists, topTracks, totalMinutes } from "@/lib/db/stats";

// GET /api/stats — the listening dashboard data as JSON, for the in-room
// computer (a client component that cannot run DB queries directly).
export async function GET() {
  const session = (await getServerSession(authOptions)) as
    | { spotifyId?: string }
    | null;
  if (!session?.spotifyId) {
    return NextResponse.json({ error: "not authenticated" }, { status: 401 });
  }
  const uid = session.spotifyId;
  return NextResponse.json({
    minutes: totalMinutes(uid),
    topArtists: topArtists(uid, 8),
    topTracks: topTracks(uid, 8),
    byHour: playsByHour(uid),
  });
}
