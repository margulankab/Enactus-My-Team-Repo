// The finder's scoring: every model gets a 0 to 1 score per dimension (log scales for speed, price and context, where ratios matter),
// and a match is the weighted mean of those scores. The screens format and lay out; they never score.
import { blended, type Model } from "./model";
import type { MeaningId } from "./registry";

export type DimId = "index" | "code" | "agents" | "speed" | "price" | "context";
export type Dim = { id: DimId; meaning: MeaningId; get(m: Model): number | null; log?: boolean; low?: boolean };

export const DIMS: readonly Dim[] = [
  { id: "index", meaning: "metric-index", get: (m) => m.index },
  { id: "code", meaning: "metric-code", get: (m) => m.bench.fcode },
  { id: "agents", meaning: "metric-agents", get: (m) => m.bench.term },
  { id: "speed", meaning: "metric-speed", get: (m) => m.speed, log: true },
  { id: "price", meaning: "metric-price", get: (m) => blended(m), log: true, low: true },
  { id: "context", meaning: "metric-context", get: (m) => m.context, log: true },
];

export type Weights = Record<DimId, number>;
/** Four levels per dimension: how much it counts. */
export const LEVELS = [
  { id: "0", label: "Ignore" },
  { id: "1", label: "Some" },
  { id: "2", label: "Much" },
  { id: "3", label: "Most" },
] as const;

export const PRESETS: readonly { id: string; label: string; weights: Weights }[] = [
  { id: "balanced", label: "Balanced", weights: { index: 3, code: 1, agents: 1, speed: 1, price: 2, context: 1 } },
  { id: "coding", label: "Coding agent", weights: { index: 2, code: 3, agents: 3, speed: 1, price: 1, context: 1 } },
  { id: "scale", label: "Chat at scale", weights: { index: 1, code: 0, agents: 0, speed: 3, price: 3, context: 0 } },
  { id: "reasoning", label: "Hard reasoning", weights: { index: 3, code: 1, agents: 1, speed: 0, price: 0, context: 1 } },
];

/** The share of the way from the worst to the best model on one dimension, 0 to 1. */
export function scorer(models: readonly Model[]): (d: Dim, m: Model) => number {
  const range = new Map<DimId, [number, number]>();
  for (const d of DIMS) {
    const v = models.map(d.get).filter((x): x is number => x !== null && x > 0).map((x) => (d.log ? Math.log10(x) : x));
    range.set(d.id, [Math.min(...v), Math.max(...v)]);
  }
  return (d, m) => {
    const raw = d.get(m);
    if (raw === null || raw <= 0) return 0;
    const [lo, hi] = range.get(d.id) as [number, number];
    const t = hi > lo ? ((d.log ? Math.log10(raw) : raw) - lo) / (hi - lo) : 1;
    return d.low ? 1 - t : t;
  };
}

export type Match = { model: Model; score: number; strengths: DimId[] };

export function rank(models: readonly Model[], weights: Weights, keep: (m: Model) => boolean): Match[] {
  const s = scorer(models);
  const total = DIMS.reduce((n, d) => n + weights[d.id], 0) || 1;
  return models
    .filter(keep)
    .map((m) => {
      const parts = DIMS.map((d) => ({ d, c: weights[d.id] * s(d, m) }));
      return { model: m, score: parts.reduce((n, p) => n + p.c, 0) / total, strengths: parts.filter((p) => weights[p.d.id] > 0).sort((a, b) => b.c - a.c).slice(0, 2).map((p) => p.d.id) };
    })
    .sort((a, b) => b.score - a.score);
}
