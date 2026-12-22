// The one place models live in memory, read through useModels(). The data is a sourced snapshot (data.ts), so the store is read only;
// the stress set repeats it with numbered copies to exercise long lists, and the empty set has none.

import { useSyncExternalStore } from "react";
import { MODELS } from "./data";
import { onDataset } from "./dataset";
import type { Model } from "./model";

let models: readonly Model[] = [];
const listeners = new Set<() => void>();

onDataset((kind) => {
  models = kind === "empty" ? [] : kind === "stress" ? stressModels() : MODELS;
  listeners.forEach((l) => l());
});

function stressModels(): Model[] {
  const out: Model[] = [];
  for (let n = 0; n < 12; n++) for (const m of MODELS) out.push(n === 0 ? m : { ...m, id: `${m.id}-${n}`, name: `${m.name} variant ${n}`, index: Math.max(1, m.index - n * 1.7) });
  return out;
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

/** Every model right now, for code that is not a component. */
export const allModels = (): readonly Model[] => models;
export const useModels = (): readonly Model[] => useSyncExternalStore(subscribe, () => models, () => models);
export const modelById = (id: string): Model | undefined => models.find((m) => m.id === id) ?? MODELS.find((m) => m.id === id);
