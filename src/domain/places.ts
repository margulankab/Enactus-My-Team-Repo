// The nav registry (D-103): one list feeds the sidebar, the tab bar and the palette. A place is derived from its meaning in the
// registry, so icon and label are declared once. No place carries a needs-you count: nothing here waits on the reader.
import { useMemo } from "react";
import type { Place } from "@kit/components";
import { meanings } from "./registry";

type PlaceId = "overview" | "models" | "compare" | "finder" | "news" | "settings";

const place = (id: PlaceId, to: string, group: Place["group"], extra: Partial<Place> = {}): Place => {
  const m = meanings[`place-${id}` as const];
  return { id, to, label: m.word.en, icon: m.glyph, group, ...extra };
};

export const PLACES: Place[] = [
  place("overview", "/", "main", { keywords: ["dashboard", "home", "figures", "leaders"], hint: "The field at a glance" }),
  place("models", "/models", "main", { keywords: ["leaderboard", "list", "table", "llm"], hint: "Every model with its figures", match: (p) => p === "/models" || p === "/model" }),
  place("compare", "/compare", "main", { keywords: ["versus", "side by side", "radar"], hint: "Up to three models side by side" }),
  place("finder", "/finder", "main", { keywords: ["recommend", "choose", "cost", "budget"], hint: "Rank models by what matters to you" }),
  place("news", "/news", "main", { keywords: ["stories", "launches", "policy", "funding"], hint: "AI news with sources" }),
  place("settings", "/settings", "account", { tab: true, keywords: ["theme", "density", "export", "sources"], hint: "Appearance, export and sources" }),
];

export function usePlaces(): Place[] {
  return useMemo(() => PLACES, []);
}
