"use client";

import { useState } from "react";
import type { SearchResult, usePlayback } from "../usePlayback";

type Playback = ReturnType<typeof usePlayback>;

export default function Shelf({
  active,
  playback,
}: {
  active: boolean;
  playback: Playback;
}) {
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
    <div className={`obj-shelf ${active ? "is-active" : ""}`}>
      {/* in-room shelf: a few record spines */}
      <div className="shelf-spines" aria-hidden>
        <span /><span /><span /><span /><span />
      </div>

      {active && (
        <div className="obj-panel obj-panel--wide" onClick={(e) => e.stopPropagation()}>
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
                    <img src={r.artUrl} alt="" width={40} height={40} />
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
      )}
    </div>
  );
}
