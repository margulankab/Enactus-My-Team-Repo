// The generated file: every model with its figures as CSV, named by download.ts's fileName rule.
import { blended, BENCH, type Model } from "./model";

const cell = (v: string | number | boolean | null): string => {
  const s = v === null ? "" : String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export function modelsCsv(models: readonly Model[]): string {
  const head = ["Model", "Lab", "Released", "Open weights", "Intelligence", "Input $/M", "Output $/M", "Blended $/M", "Tokens/s", "First token (s)", "Context (K)", "Setting", ...BENCH.map((b) => b.name)];
  const rows = models.map((m) => [m.name, m.lab, m.released, m.open, m.index, m.pin, m.pout, Math.round(blended(m) * 1000) / 1000, m.speed, m.ttft, m.context, m.setting, ...BENCH.map((b) => m.bench[b.id])]);
  return [head, ...rows].map((r) => r.map(cell).join(",")).join("\n");
}
