// The models on the compare screen: at most three, kept in this browser. Adding a fourth drops the oldest. Every change returns its undo.

import { store } from "../app/session";
import { MODELS } from "./data";

export const COMPARE_MAX = 3;
const KEY = "atlas-compare";

const read = (): string[] => {
  try {
    const v = JSON.parse(window.localStorage.getItem(KEY) ?? "null");
    if (Array.isArray(v)) return v.filter((x): x is string => typeof x === "string" && MODELS.some((m) => m.id === x)).slice(0, COMPARE_MAX);
  } catch {
    /* storage blocked or broken: start from the default */
  }
  return ["claude-opus-5-6", "gpt-6-3-astra", "gemini-4-neon"];
};

const picked = store<readonly string[]>(read());
const save = (ids: readonly string[]) => {
  picked.set(ids);
  try {
    window.localStorage.setItem(KEY, JSON.stringify(ids));
  } catch {
    /* storage blocked: the choice lasts until reload */
  }
};

export const useCompared = picked.use;
export const compared = picked.get;

/** Puts models on the compare screen. Returns the undo. */
export function addToCompare(ids: readonly string[]): () => void {
  const before = picked.get();
  const next = [...before.filter((x) => !ids.includes(x)), ...ids].slice(-COMPARE_MAX);
  save(next);
  return () => save(before);
}

/** Takes models off the compare screen. Returns the undo. */
export function removeFromCompare(ids: readonly string[]): () => void {
  const before = picked.get();
  save(before.filter((x) => !ids.includes(x)));
  return () => save(before);
}
