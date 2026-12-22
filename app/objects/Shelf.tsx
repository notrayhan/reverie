"use client";

import { useState } from "react";
import type { SearchResult, usePlayback } from "../usePlayback";

type Playback = ReturnType<typeof usePlayback>;

// In-room hotspot over the illustrated vinyl wall shelf.
export default function Shelf({ active }: { active: boolean }) {
  return (
    <div className={`obj-shelf ${active ? "is-active" : ""}`}>
      <span className="hotspot-glow hotspot-glow--shelf" aria-hidden />
      <span className="hotspot-label" aria-hidden>shelf</span>
    </div>
  );
}

// Panel: renders in the 1x overlay (outside the scaled scene) when active.
export function ShelfPanel({ playback }: { playback: Playback }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [searching, setSearching] = useState(false);

  async function onSearch(e: React.FormEvent) {
    e.preventDefault();
    setSearching(true);
    try {
      setResults(await playback.search(query));
    } finally {
      setSearching(false);
    }
  }

  return (
    <div className="obj-panel obj-panel--wide">
      <h2>the shelf</h2>
      <form onSubmit={onSearch} className="shelf-search">
        <input
          className="reverie-input"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="search for a record…"
          aria-label="Search songs"
          style={{ flex: 1 }}
        />
        <button className="reverie-btn" type="submit" disabled={searching}>
          {searching ? "looking…" : "search"}
        </button>
      </form>

      <ul className="shelf-results">
        {results.map((r) => (
          <li key={r.id}>
            <button className="shelf-result" onClick={() => playback.playUri(r.uri)}>
              {r.artUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={r.artUrl} alt="" width={40} height={40} crossOrigin="anonymous" />
              )}
              <span>
                <strong>{r.name}</strong>
                <br />
                <span className="muted">{r.artist}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>

      <p className="muted" style={{ marginTop: 12 }}>
        saved playlists are coming to the shelf next.
      </p>
    </div>
  );
}
