"use client";

import { SegmentedControl } from "@lance-live/sds";

export type Range = "7d" | "14d";

const RANGES = [
  { value: "7d", label: "7d" },
  { value: "14d", label: "14d" },
];

/** The window a leaderboard counts over. It sits in the widget head and swaps the rows. */
export function RangeSegments({ value, onChange }: { value: Range; onChange: (next: Range) => void }) {
  return <SegmentedControl aria-label="Range" className="home-range" value={value} onValueChange={(next) => onChange(next as Range)} options={RANGES} />;
}

/** First and last initial, or the first two letters of a single name. */
export function initialsFrom(name: string) {
  const parts = name.trim().split(/\s+/);
  return (parts.length > 1 ? parts[0][0] + parts[parts.length - 1][0] : name.slice(0, 2)).toUpperCase();
}
