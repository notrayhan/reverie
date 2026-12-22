"use client";

import type { Collectible } from "@/lib/room";

function CollectibleArt({ id }: { id: string }) {
  switch (id) {
    case "first-spin":
      // Tiny cassette
      return (
        <svg viewBox="0 0 44 28" aria-hidden>
          <rect x="2" y="2" width="40" height="24" rx="4" fill="#c97a63" stroke="#241a1f" strokeWidth="2" />
          <rect x="6" y="6" width="32" height="10" rx="2" fill="#f2e9dd" />
          <circle cx="14" cy="11" r="3.5" fill="#241a1f" />
          <circle cx="30" cy="11" r="3.5" fill="#241a1f" />
          <rect x="13" y="20" width="18" height="4" rx="1" fill="#241a1f" opacity="0.6" />
        </svg>
      );
    case "hour-club":
      // Warm ceramic mug
      return (
        <svg viewBox="0 0 38 38" aria-hidden>
          <path d="M26 16h5a4 4 0 0 1 0 8h-5" fill="none" stroke="#f2e9dd" strokeWidth="3" />
          <rect x="8" y="13" width="18" height="18" rx="4" fill="#f2e9dd" stroke="#241a1f" strokeWidth="2" />
          <rect x="10" y="18" width="14" height="5" rx="1" fill="#e8a552" opacity="0.85" />
          <path d="M13 9c0-2 2-2 2-4M19 9c0-2 2-2 2-4" fill="none" stroke="#cbb6a8" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case "deep-listener":
      // Window plant
      return (
        <svg viewBox="0 0 46 58" aria-hidden>
          <path d="M23 29C14 25 8 18 10 10c7 3 13 9 13 19Z" fill="#7fae9e" />
          <path d="M23 29C32 25 38 18 36 10c-7 3-13 9-13 19Z" fill="#5e9484" />
          <path d="M23 30c-3-10-2-20 0-26 2 6 3 16 0 26Z" fill="#9bc5b5" />
          <path d="M12 31h22l-4 22H16Z" fill="#b97b5d" stroke="#241a1f" strokeWidth="2" />
          <rect x="10" y="29" width="26" height="5" rx="2" fill="#cf8f6f" stroke="#241a1f" strokeWidth="2" />
        </svg>
      );
    case "archivist":
      // Framed gold vinyl record
      return (
        <svg viewBox="0 0 56 56" aria-hidden>
          <rect x="3" y="3" width="50" height="50" rx="5" fill="#2b2129" stroke="#d9c3a8" strokeWidth="3" />
          <circle cx="28" cy="28" r="18" fill="#e8b85a" stroke="#a67c2e" strokeWidth="2" />
          <circle cx="28" cy="28" r="12" fill="none" stroke="#b98e3a" strokeWidth="1" />
          <circle cx="28" cy="28" r="6" fill="#cf8a86" />
          <circle cx="28" cy="28" r="1.8" fill="#241a1f" />
        </svg>
      );
    case "night-owl":
      // Moon lamp
      return (
        <svg viewBox="0 0 40 40" aria-hidden>
          <circle cx="20" cy="19" r="14" fill="#f3d28b" opacity="0.22" />
          <path d="M24 9a11 11 0 1 0 6 19 9 9 0 1 1-6-19Z" fill="#f6d58b" stroke="#241a1f" strokeWidth="1.5" />
          <rect x="14" y="31" width="12" height="4" rx="2" fill="#b39b7f" />
        </svg>
      );
    default:
      // Genre tape / ribbon badge
      return (
        <svg viewBox="0 0 40 36" aria-hidden>
          <circle cx="20" cy="15" r="11" fill="#7fae9e" stroke="#241a1f" strokeWidth="2" />
          <path d="M14 24l-2 10 8-4 8 4-2-10" fill="#cf8a86" stroke="#241a1f" strokeWidth="2" strokeLinejoin="round" />
          <path d="M20 9l1.8 3.6 4 .6-2.9 2.8.7 4L20 18l-3.6 2 .7-4-2.9-2.8 4-.6Z" fill="#f2e9dd" />
        </svg>
      );
  }
}

export default function Collectibles({
  items,
  selectedId,
  onSelect,
  disabled,
}: {
  items: Collectible[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  disabled: boolean;
}) {
  return (
    <>
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          className={`collectible collectible--${item.slot} ${item.unlocked ? "is-unlocked" : "is-locked"} ${selectedId === item.id ? "is-selected" : ""}`}
          onClick={() => onSelect(selectedId === item.id ? null : item.id)}
          aria-label={`${item.label}: ${item.unlocked ? "unlocked" : `${item.progress} of ${item.target} ${item.unit}`}`}
          aria-pressed={selectedId === item.id}
          title={`${item.label} (${item.unlocked ? "unlocked" : `${item.progress}/${item.target} ${item.unit}`})`}
          disabled={disabled}
        >
          <CollectibleArt id={item.id} />
        </button>
      ))}
    </>
  );
}
