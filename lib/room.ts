export type RoomThemeId = "dusk" | "lofi" | "rock" | "hiphop" | "electronic";

export type GenreCount = {
  genre: string;
  plays: number;
  minutes: number;
};

export type ThemePlaySample = {
  genres: string[];
  msPlayed: number;
};

export type Collectible = {
  id: string;
  slot: "shelf-left" | "desk" | "floor" | "wall" | "window" | "shelf-right";
  label: string;
  rule: string;
  unlocked: boolean;
  progress: number;
  target: number;
  unit: string;
  detail?: string;
};

// Word-boundary patterns avoid substring false positives ("alt" vs "waltz",
// "emo" vs "demo", "pop" stealing "dream pop" from rock).
export const ROOM_THEMES: { id: RoomThemeId; label: string; patterns: RegExp[] }[] = [
  { id: "dusk", label: "dusk bedroom", patterns: [] },
  {
    id: "lofi",
    label: "rainy study",
    patterns: [/\blo-?fi\b/, /\bjazz\b/, /\bambient\b/, /\bchill\w*\b/, /\bstudy\b/, /\bbossa\b/, /\binstrumental\b/],
  },
  {
    id: "rock",
    label: "indie attic",
    patterns: [/\brock\b/, /\bindie\b/, /\bshoegaze\b/, /\bpunk\b/, /\bgrunge\b/, /\balternative\b/, /\balt\b/, /\bmetal\b/, /\bemo\b/, /\bdream pop\b/],
  },
  {
    id: "hiphop",
    label: "golden lounge",
    patterns: [/\bhip[- ]?hop\b/, /\brap\b/, /\br&b\b/, /\brnb\b/, /\bsoul\b/, /\bfunk\b/, /\bneo[- ]?soul\b/],
  },
  {
    id: "electronic",
    label: "midnight synth",
    patterns: [/\belectronic\b/, /\bsynth\w*\b/, /\bhouse\b/, /\btechno\b/, /\bedm\b/, /\bdance\b/, /\bvaporwave\b/, /^(?:synth )?pop$/],
  },
];

// Score each theme once per play so multi-genre tracks do not get multiplied.
export function pickRoomTheme(samples: ThemePlaySample[]): RoomThemeId {
  const scores = new Map<RoomThemeId, number>();

  for (const sample of samples) {
    const unique = sample.genres.map((g) => g.trim().toLowerCase()).filter(Boolean);
    if (unique.length === 0) continue;

    for (const theme of ROOM_THEMES) {
      if (theme.patterns.length === 0) continue;
      if (unique.some((g) => theme.patterns.some((p) => p.test(g)))) {
        scores.set(theme.id, (scores.get(theme.id) ?? 0) + sample.msPlayed);
      }
    }
  }

  let best: RoomThemeId = "dusk";
  let bestScore = 0;
  for (const theme of ROOM_THEMES) {
    const score = scores.get(theme.id) ?? 0;
    if (score > bestScore) {
      bestScore = score;
      best = theme.id;
    }
  }

  return best;
}

export function computeCollectibles(input: {
  minutes: number;
  nightPlays: number;
  topGenre: { genre: string; plays: number } | null;
}): Collectible[] {
  const genrePlays = input.topGenre?.plays ?? 0;

  return [
    {
      id: "first-spin",
      slot: "shelf-left",
      label: "tiny cassette",
      rule: "listen 15 minutes",
      unlocked: input.minutes >= 15,
      progress: Math.min(input.minutes, 15),
      target: 15,
      unit: "min",
    },
    {
      id: "hour-club",
      slot: "desk",
      label: "warm mug",
      rule: "listen 1 hour",
      unlocked: input.minutes >= 60,
      progress: Math.min(input.minutes, 60),
      target: 60,
      unit: "min",
    },
    {
      id: "deep-listener",
      slot: "floor",
      label: "desk plant",
      rule: "listen 5 hours",
      unlocked: input.minutes >= 300,
      progress: Math.min(input.minutes, 300),
      target: 300,
      unit: "min",
    },
    {
      id: "archivist",
      slot: "wall",
      label: "gold record",
      rule: "listen 20 hours",
      unlocked: input.minutes >= 1200,
      progress: Math.min(input.minutes, 1200),
      target: 1200,
      unit: "min",
    },
    {
      id: "night-owl",
      slot: "window",
      label: "moon lamp",
      rule: "3 plays after 11 pm",
      unlocked: input.nightPlays >= 3,
      progress: Math.min(input.nightPlays, 3),
      target: 3,
      unit: "plays",
    },
    {
      id: "genre-devotee",
      slot: "shelf-right",
      label: "genre tape",
      rule: "10 plays in one genre",
      unlocked: genrePlays >= 10,
      progress: Math.min(genrePlays, 10),
      target: 10,
      unit: "plays",
      detail: input.topGenre?.genre,
    },
  ];
}
