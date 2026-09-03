"use client";

import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

// Listening-by-hour bar chart — the "you listen most at 11pm" view that
// Spotify Wrapped does not give you. Client component: Recharts needs the DOM.
// `compact` tunes it for the small CRT screen: smaller ticks, fewer labels.
export default function HourChart({
  data,
  height = 220,
  compact = false,
}: {
  data: { hour: number; plays: number }[];
  height?: number;
  compact?: boolean;
}) {
  const rows = data.map((d) => ({
    label: `${String(d.hour).padStart(2, "0")}h`,
    plays: d.plays,
  }));

  const tickSize = compact ? 7 : 10;
  // On the small chart, label every 6th hour (00, 06, 12, 18) instead of all 24.
  const interval = compact ? 5 : 1;

  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={rows} margin={{ top: 6, right: 4, left: compact ? -28 : -20, bottom: 0 }}>
        <XAxis
          dataKey="label"
          tick={{ fill: "var(--ink-faint, #9c8577)", fontSize: tickSize }}
          interval={interval}
          axisLine={{ stroke: "var(--line, #4a3a44)" }}
          tickLine={false}
        />
        <YAxis
          allowDecimals={false}
          width={compact ? 22 : 34}
          tick={{ fill: "var(--ink-faint, #9c8577)", fontSize: tickSize }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip
          contentStyle={{
            background: "var(--surface, #33272f)",
            border: "1px solid var(--line, #4a3a44)",
            borderRadius: 8,
            fontSize: 12,
          }}
          labelStyle={{ color: "var(--ink, #f2e9dd)" }}
          cursor={{ fill: "rgba(232,165,82,0.12)" }}
          formatter={(value: number) => [`${value} ${value === 1 ? "play" : "plays"}`, ""]}
          labelFormatter={(label: string) => `at ${label}`}
        />
        <Bar dataKey="plays" fill="#e8a552" radius={[2, 2, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
