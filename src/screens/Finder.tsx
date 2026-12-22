// "Finder": one question, which model fits what I need? On the left what matters (a preset, then four levels per measure) and the
// limits (price, context, weights); on the right the best matches with their score and why, and what they would cost a month at
// your volume. Every change ranks again at once; nothing is saved.
import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { EmptyState, Field, Figure, Panel, Segmented, Select, SettingsRow, Switch } from "@kit/components";
import { listItem, transitions, useFirstVisit } from "@kit/motion";
import { useScreenFixture, type FixtureId } from "@kit/fixtures";
import { DIMS, LEVELS, PRESETS, rank, type DimId, type Weights } from "../domain/finder";
import { showRecord } from "../domain/links";
import { ModelLogo } from "../domain/Logo";
import { blended, monthly } from "../domain/model";
import { glyphOf, wordOf } from "../domain/registry";
import { useModels } from "../domain/store";
import { fmt, usd } from "../app/fmt";
import { useRoute } from "../app/router";
import { Bar } from "./Bar";
import { NamedMeters } from "./NamedMeters";
import { Hero } from "../look/Hero";

export const FINDER_FIXTURES: readonly FixtureId[] = ["normal", "empty", "loading"];

const MAX_PRICE = [
  { id: "any", label: "Any price", v: Infinity },
  { id: "0.5", label: "Up to $0.50", v: 0.5 },
  { id: "1", label: "Up to $1", v: 1 },
  { id: "2", label: "Up to $2", v: 2 },
  { id: "5", label: "Up to $5", v: 5 },
] as const;
const MIN_CONTEXT = [
  { id: "0", label: "Any size", v: 0 },
  { id: "256", label: "256K or more", v: 256 },
  { id: "1000", label: "1M or more", v: 1000 },
] as const;
const SHARE = [
  { id: "50", label: "50% input" },
  { id: "75", label: "75% input" },
  { id: "90", label: "90% input" },
] as const;
const SHOWN = 6;

export function Finder() {
  const fixture = useScreenFixture(FINDER_FIXTURES);
  const [, go] = useRoute();
  const models = useModels();
  const [preset, setPreset] = useState<string>("balanced");
  const [weights, setWeights] = useState<Weights>(PRESETS[0].weights);
  const [price, setPrice] = useState<string>("any");
  const [minCtx, setMinCtx] = useState<string>("0");
  const [openOnly, setOpenOnly] = useState(false);
  const [millions, setMillions] = useState("100");
  const [share, setShare] = useState<string>("75");
  const first = useFirstVisit("finder-matches");

  const choosePreset = (id: string) => {
    setPreset(id);
    const p = PRESETS.find((x) => x.id === id);
    if (p) setWeights(p.weights);
  };
  const setWeight = (id: DimId, level: string) => {
    setWeights((w) => ({ ...w, [id]: Number(level) }));
    setPreset("custom");
  };

  const maxPrice = MAX_PRICE.find((p) => p.id === price)?.v ?? Infinity;
  const ctxMin = MIN_CONTEXT.find((c) => c.id === minCtx)?.v ?? 0;
  const matches = useMemo(() => rank(models, weights, (m) => blended(m) <= maxPrice && m.context >= ctxMin && (!openOnly || m.open)), [models, weights, maxPrice, ctxMin, openOnly]);
  const top = matches.slice(0, SHOWN);
  const volume = Math.max(0, Number(millions.replace(/[^0-9.]/g, "")) || 0);
  const inputShare = Number(share) / 100;
  const state = fixture === "loading" ? "loading" : models.length === 0 ? "empty" : "ready";
  const presetOptions = [...PRESETS.map((p) => ({ id: p.id, label: p.label })), ...(preset === "custom" ? [{ id: "custom", label: "Custom" }] : [])];

  return (
    <>
      <Hero lines={["find", "yours"]} label="Finder" size="m" aside={<p className="hero-lede">Say what matters and set your limits. The best matches rise to the top.</p>} />
      <div className="fd-grid">
        <div className="fd-side">
          <Panel id="weights" glyph={glyphOf("section-weights")} title={wordOf("section-weights")} state={state} result={{ title: "No models to rank" }}>
            <div className="panel-pad fd-controls">
              <Segmented label="Preset" value={preset} onChange={choosePreset} options={presetOptions} fold />
              <div className="fd-rows">
                {DIMS.map((d) => (
                  <SettingsRow key={d.id} icon={glyphOf(d.meaning)} label={wordOf(d.meaning)} control={<Select<string> label={wordOf(d.meaning)} value={String(weights[d.id])} options={LEVELS} onChange={(v) => setWeight(d.id, v)} />} />
                ))}
              </div>
            </div>
          </Panel>
          <Panel id="limits" glyph={glyphOf("section-limits")} title={wordOf("section-limits")} state={state} result={{ title: "No models to rank" }}>
            <div className="panel-pad fd-rows">
              <SettingsRow label="Highest price" description="Blended, per million tokens" control={<Select<string> label="Highest price" value={price} options={MAX_PRICE} onChange={setPrice} />} />
              <SettingsRow label="Smallest context" control={<Select<string> label="Smallest context" value={minCtx} options={MIN_CONTEXT} onChange={setMinCtx} />} />
              <SettingsRow label="Open weights only" description="Models you can run yourself" control={<Switch label="Open weights only" checked={openOnly} onCheckedChange={setOpenOnly} />} />
            </div>
          </Panel>
        </div>

        <div className="fd-main">
          <Panel id="matches" glyph={glyphOf("section-matches")} title={wordOf("section-matches")} meta={top[0] ? `${top[0].model.name} fits best` : undefined} count={state === "ready" ? matches.length : undefined} state={state} result={{ title: "No models to rank" }}>
            {top.length === 0 ? (
              <EmptyState title="No model meets these limits" action={{ label: "Clear limits", glyph: "close", run: () => { setPrice("any"); setMinCtx("0"); setOpenOnly(false); } }} />
            ) : (
              <ol className="fd-list">
                {top.map((x, i) => (
                  // A new ranking moves each row to its new place (one position transform, control duration); the first visit staggers in (D-075).
                  <motion.li key={x.model.id} layout="position" {...listItem(i, first)} transition={{ ...listItem(i, first).transition, layout: transitions.control }}>
                    <button type="button" className="ctl fd-row" onClick={() => go(showRecord(x.model.id))}>
                      <span className="t-meta t-num fd-rank">{i + 1}</span>
                      <ModelLogo model={x.model} size="md" />
                      <span className="fd-name">
                        <span className="t-strong">{x.model.name}</span>
                        <span className="t-meta">Strong on {x.strengths.map((s) => wordOf(DIMS.find((d) => d.id === s)!.meaning).toLowerCase()).join(" and ")}</span>
                      </span>
                      <span className="fd-score">
                        <Bar value={x.score * 100} max={100} lab={x.model.lab} first={first} index={i} label={`${x.model.name} matches ${Math.round(x.score * 100)}%`} />
                        <span className="t-num t-strong"><Figure value={Math.round(x.score * 100)} format={(n) => `${fmt.int(n)}%`} reserve="100%" label={`${x.model.name} match`} /></span>
                      </span>
                    </button>
                  </motion.li>
                ))}
              </ol>
            )}
          </Panel>

          <Panel id="cost" glyph={glyphOf("section-cost")} title={wordOf("section-cost")} meta="the best matches at your volume" state={state} result={{ title: "No models to price" }}>
            <div className="panel-pad fd-cost">
              <div className="fd-inputs">
                <Field label="Million tokens a month" value={millions} onChange={setMillions} inputMode="numeric" />
                <Segmented label="Input and output" value={share} onChange={setShare} options={SHARE} />
              </div>
              <NamedMeters label="Monthly cost of the best matches" visit="finder-cost" items={top.map((x) => ({ model: x.model, value: monthly(x.model, volume, inputShare), text: usd(monthly(x.model, volume, inputShare)), format: usd }))} onOpen={(m) => go(showRecord(m.id))} />
            </div>
          </Panel>
        </div>
      </div>
    </>
  );
}
