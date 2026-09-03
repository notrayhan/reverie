"use client";

import { useSession, signIn, signOut } from "next-auth/react";
import Room from "./Room";

export default function Home() {
  const { data: session, status } = useSession();

  if (status === "loading")
    return (
      <main className="reverie-main">
        <p style={{ color: "var(--ink-soft)" }}>Warming up the room…</p>
      </main>
    );

  if (!session) {
    return (
      <main className="reverie-main">
        <h1>Reverie</h1>
        <p style={{ color: "var(--ink-soft)", maxWidth: "48ch", fontSize: "1.1rem" }}>
          Your room, in music. Put a record on, and let the space fill up with
          everything you listen to.
        </p>
        <button className="reverie-btn" onClick={() => signIn("spotify")} style={{ marginTop: "1rem" }}>
          Come in with Spotify
        </button>
      </main>
    );
  }

  return (
    <main className="reverie-main" style={{ maxWidth: 1100 }}>
      <header
        style={{
          display: "flex",
          alignItems: "baseline",
          justifyContent: "space-between",
          gap: 12,
          flexWrap: "wrap",
          marginBottom: "1rem",
        }}
      >
        <h1 style={{ margin: 0 }}>reverie</h1>
        <span style={{ color: "var(--ink-soft)", fontSize: "0.95rem" }}>
          {session.user?.name ?? session.user?.email} ·{" "}
          <button
            onClick={() => signOut()}
            className="reverie-btn-soft"
            style={{ padding: "0.2rem 0.6rem" }}
          >
            leave
          </button>
        </span>
      </header>
      <Room accessToken={(session as { accessToken?: string }).accessToken} />
    </main>
  );
}
