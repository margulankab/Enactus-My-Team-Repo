// The palette items that belong to the domain: every model opens its own page, every story opens in the news. The places,
// "Show shortcuts" and "Switch theme" are the shell's (App.tsx).
import type { PaletteItem } from "@kit/components";
import { MODELS } from "./data";
import { NEWS } from "./news";
import { showRecord, showStory } from "./links";
import { glyphOf } from "./registry";

export const domainPaletteItems = (_path: string, go: (to: string) => void): PaletteItem[] => [
  ...MODELS.map((m) => ({ id: `model-${m.id}`, label: m.name, hint: m.lab, icon: glyphOf("place-models"), group: "Models", keywords: [m.lab, m.open ? "open weights" : "proprietary"], run: () => go(showRecord(m.id)) })),
  ...NEWS.map((s) => ({ id: `story-${s.id}`, label: s.title, hint: s.source, icon: glyphOf("place-news"), group: "News", keywords: [s.topic, s.lab ?? ""], run: () => go(showStory(s.id)) })),
];
