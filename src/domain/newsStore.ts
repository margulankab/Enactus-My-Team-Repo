// The news stories, newest first, read through useNews(). The empty dataset has none; every other dataset shows the sourced file.

import { useSyncExternalStore } from "react";
import { onDataset } from "./dataset";
import { NEWS } from "./news";
import type { Story } from "./model";

const SORTED: readonly Story[] = [...NEWS].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
let stories: readonly Story[] = [];
const listeners = new Set<() => void>();

onDataset((kind) => {
  stories = kind === "empty" ? [] : SORTED;
  listeners.forEach((l) => l());
});

export const useNews = (): readonly Story[] => useSyncExternalStore((l) => (listeners.add(l), () => listeners.delete(l)), () => stories, () => stories);
export const storiesAbout = (modelId: string): Story[] => SORTED.filter((s) => s.models.includes(modelId));
