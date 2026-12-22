// The four figures above the model list (D-260) and its "new this month" rows. They describe the whole field; a filter narrows the
// rows below, never the figures. Screens format and lay out; they never count.
import type { KpiCell } from "@kit/components";
import { fmt, score, tps, usd } from "../app/fmt";
import { blended, type Model } from "./model";
import { glyphOf, wordOf } from "./registry";

const median = (v: readonly number[]): number => {
  const s = [...v].sort((a, b) => a - b);
  const n = s.length;
  return n === 0 ? 0 : n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2;
};

export function modelFigures(models: readonly Model[], asOf: string): { cells: KpiCell[]; recent: Model[] } {
  const open = models.filter((m) => m.open).length;
  const top = [...models].sort((a, b) => b.index - a.index)[0];
  const fast = [...models].sort((a, b) => b.speed - a.speed)[0];
  const prices = models.map(blended);
  const cells: KpiCell[] = [
    {
      id: "count", label: wordOf("metric-count"), icon: glyphOf("metric-count"), value: models.length, format: fmt.int, reserve: "999",
      meter: { split: [{ id: "closed", label: wordOf("proprietary"), value: models.length - open, tone: 1 }, { id: "open", label: wordOf("open-weights"), value: open, tone: 2 }] },
      caption: "Proprietary and open weights",
    },
    { id: "top", label: wordOf("metric-index"), icon: glyphOf("metric-index"), value: top?.index ?? null, format: score, reserve: "99.9", round: false, caption: top ? `Top score, ${top.name}` : "No models" },
    { id: "price", label: wordOf("metric-price"), icon: glyphOf("metric-price"), value: prices.length ? median(prices) : null, format: usd, reserve: "$99.99", round: false, caption: "Median blended price per M" },
    { id: "speed", label: wordOf("metric-speed"), icon: glyphOf("metric-speed"), value: fast?.speed ?? null, format: tps, reserve: "999 tok/s", caption: fast ? `Fastest, ${fast.name}` : "No models" },
  ];
  const month = asOf.slice(0, 7);
  const recent = models.filter((m) => m.released.startsWith(month)).sort((a, b) => b.released.localeCompare(a.released));
  return { cells, recent };
}
