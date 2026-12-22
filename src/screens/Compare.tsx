// "Compare": up to three models side by side, one question: which of these is better for what? One module holds the table: a column
// per model with its logo and a way to take it off, a row per measure with the figure and a thin meter scaled to the whole atlas.
// The best figure of a row is in strong ink; the rest stay muted. Models join from here (the picker), from a row's menu or with "c".
import { useMemo } from "react";
import { motion } from "motion/react";
import { EmptyState, Figure, IconButton, Panel, Select, reportAction } from "@kit/components";
import { listItem, useFirstVisit } from "@kit/motion";
import { useScreenFixture, type FixtureId } from "@kit/fixtures";
import { COMPARE_MAX, addToCompare, removeFromCompare, useCompared } from "../domain/compare";
import { showRecord } from "../domain/links";
import { ModelLogo } from "../domain/Logo";
import { BENCH, blended, valueOf, type Model } from "../domain/model";
import { glyphOf, wordOf } from "../domain/registry";
import { allModels, modelById, useModels } from "../domain/store";
import { ctx, longDay, pctScore, score, secs, tps, usd } from "../app/fmt";
import { useRoute } from "../app/router";
import { Bar } from "./Bar";
import { Hero } from "../look/Hero";

/** Each column's series tone, in order: the three chart tones that are not ink (chart-1 is ink). */
const TONES = [2, 3, 5] as const;

export const COMPARE_FIXTURES: readonly FixtureId[] = ["normal", "empty", "loading"];

type Row = { id: string; label: string; get(m: Model): number | null; text(n: number): string; high: boolean };
const ROWS: readonly Row[] = [
  { id: "index", label: "Intelligence", get: (m) => m.index, text: score, high: true },
  ...BENCH.map((b) => ({ id: b.id, label: b.short, get: (m: Model) => m.bench[b.id], text: pctScore, high: true })),
  { id: "speed", label: "Speed", get: (m) => m.speed, text: tps, high: true },
  { id: "ttft", label: "First token", get: (m) => m.ttft, text: secs, high: false },
  { id: "pin", label: "Input price", get: (m) => m.pin, text: usd, high: false },
  { id: "pout", label: "Output price", get: (m) => m.pout, text: usd, high: false },
  { id: "blended", label: "Blended price", get: blended, text: usd, high: false },
  { id: "context", label: "Context", get: (m) => m.context, text: ctx, high: true },
  { id: "value", label: "Value", get: valueOf, text: score, high: true },
];

export function Compare() {
  const fixture = useScreenFixture(COMPARE_FIXTURES);
  const [, go] = useRoute();
  const models = useModels();
  const ids = useCompared();
  const picked = ids.map(modelById).filter((m): m is Model => m !== undefined && models.some((x) => x.id === m.id));
  const state = fixture === "loading" ? "loading" : "ready";
  const first = useFirstVisit("compare");

  // Per row: the best figure among the picked models, and the largest in the atlas for the meter's full end.
  const table = useMemo(
    () =>
      ROWS.map((r) => {
        const vals = picked.map((m) => r.get(m));
        const known = vals.filter((v): v is number => v !== null);
        const best = known.length > 1 ? (r.high ? Math.max(...known) : Math.min(...known)) : null;
        const max = Math.max(...allModels().map((m) => r.get(m) ?? 0)) || 1;
        return { r, vals, best, max };
      }),
    [picked],
  );
  const wins = picked.map((_, i) => table.filter((t) => t.best !== null && t.vals[i] === t.best).length);
  const leader = picked.length > 1 ? picked[wins.indexOf(Math.max(...wins))] : null;

  const options = [{ id: "", label: picked.length >= COMPARE_MAX ? "Swap in a model" : "Add a model" }, ...models.filter((m) => !ids.includes(m.id)).map((m) => ({ id: m.id, label: m.name }))];

  return (
    <>
      <Hero lines={["side", "by side"]} label="Compare" size="m" aside={<p className="hero-lede">Up to three models across fourteen measures.</p>} />
      <div className="cmp">
        <Panel
          id="compare"
          glyph={glyphOf("section-compared")}
          title={wordOf("section-compared")}
          meta={leader ? `${leader.name} leads on ${Math.max(...wins)} of ${ROWS.length} measures` : undefined}
          status={<Select<string> label="Add a model" value="" options={options} onChange={(id) => id && reportAction({ message: `${modelById(id)?.name ?? "Model"} added to compare`, undo: addToCompare([id]) })} />}
          state={state}
        >
          {picked.length === 0 ? (
            <EmptyState title="Pick a model to compare" action={{ label: "Open models", glyph: "table", run: () => go("/models") }} />
          ) : (
            <div className="cmp-scroll">
              <table className="cmp-table">
                <thead>
                  <tr>
                    <th scope="col" className="cmp-measure"><span className="sr-only">Measure</span></th>
                    {picked.map((m, i) => (
                      <motion.th key={m.id} scope="col" {...listItem(i, first)}>
                        <span className="cmp-head">
                          <span className="swatch" data-tone={TONES[i]} aria-hidden="true" />
                          <button type="button" className="ctl cmp-name" onClick={() => go(showRecord(m.id))}>
                            <ModelLogo model={m} size="md" />
                            <span>
                              <span className="t-strong">{m.name}</span>
                              <span className="t-meta cmp-lab">{m.lab}, {longDay(m.released)}</span>
                            </span>
                          </button>
                          <IconButton glyph="close" label={`Remove ${m.name}`} size="md" onClick={() => reportAction({ message: `${m.name} removed from compare`, undo: removeFromCompare([m.id]) })} />
                        </span>
                      </motion.th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {table.map(({ r, vals, best, max }) => (
                    <tr key={r.id}>
                      <th scope="row" className="cmp-measure">{r.label}</th>
                      {vals.map((v, i) => (
                        <td key={picked[i].id} data-best={v !== null && v === best ? "" : undefined}>
                          {v === null ? (
                            <span className="rec-none">No reading</span>
                          ) : (
                            <span className="cmp-cell">
                              <span className="t-num cmp-val"><Figure value={v} format={r.text} round={false} label={`${picked[i].name}, ${r.label}`} /></span>
                              {/* Longer is better on every row: for price and latency the bar measures how far below the dearest or slowest model it is. */}
                              <Bar value={r.high ? v : max - v + Math.min(...allModels().map((m) => r.get(m) ?? max))} max={max} tone={TONES[i]} first={first} index={i} label={`${picked[i].name}, ${r.label}: ${r.text(v)}`} />
                            </span>
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                  <tr>
                    <th scope="row" className="cmp-measure">Tested at</th>
                    {picked.map((m) => <td key={m.id}>{m.setting} reasoning</td>)}
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </Panel>
      </div>
    </>
  );
}
