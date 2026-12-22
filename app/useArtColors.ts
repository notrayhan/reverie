"use client";

import { useEffect, useState } from "react";

export type ArtColors = {
  lamp: string;
  glow: string;
  wallTint: string;
};

// Sample album art on a tiny offscreen canvas so room lighting tracks the
// current cover with zero extra dependencies. Falls back to null on CORS/error.
export function useArtColors(artUrl?: string): ArtColors | null {
  const [colors, setColors] = useState<ArtColors | null>(null);

  useEffect(() => {
    if (!artUrl) {
      setColors(null);
      return;
    }

    let cancelled = false;
    const img = new Image();
    img.crossOrigin = "anonymous";

    img.onload = () => {
      if (cancelled) return;
      try {
        const size = 16;
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        ctx.drawImage(img, 0, 0, size, size);
        const { data } = ctx.getImageData(0, 0, size, size);

        let rSum = 0;
        let gSum = 0;
        let bSum = 0;
        let count = 0;

        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const lum = 0.299 * r + 0.587 * g + 0.114 * b;
          const spread = Math.max(r, g, b) - Math.min(r, g, b);
          if (lum > 35 && lum < 230 && spread > 18) {
            rSum += r;
            gSum += g;
            bSum += b;
            count += 1;
          }
        }

        if (count === 0) {
          setColors(null);
          return;
        }

        const r = Math.round(rSum / count);
        const g = Math.round(gSum / count);
        const b = Math.round(bSum / count);
        // Lift very dark covers so lamp accents stay visible on dim room surfaces.
        const avgLum = 0.299 * r + 0.587 * g + 0.114 * b;
        const lift = avgLum < 120 ? 120 - avgLum : 0;
        const lr = Math.min(255, Math.round(r + lift));
        const lg = Math.min(255, Math.round(g + lift));
        const lb = Math.min(255, Math.round(b + lift));
        setColors({
          lamp: `rgb(${lr}, ${lg}, ${lb})`,
          glow: `rgba(${lr}, ${lg}, ${lb}, 0.28)`,
          wallTint: `rgba(${lr}, ${lg}, ${lb}, 0.12)`,
        });
      } catch {
        setColors(null);
      }
    };

    img.onerror = () => {
      if (!cancelled) setColors(null);
    };
    img.src = artUrl;

    return () => {
      cancelled = true;
      img.onload = null;
      img.onerror = null;
    };
  }, [artUrl]);

  return colors;
}
