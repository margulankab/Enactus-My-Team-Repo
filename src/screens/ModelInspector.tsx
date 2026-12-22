// The inspector of the model list (D-259): the name with its logo, label and value rows for the facts, the six benchmarks as meters,
// and the stories that mention the model. No forms: the data is a sourced snapshot. The model's own page shows the same pieces.
import type { ReactNode } from "react";
import { Button, reportAction } from "@kit/components";
import { addToCompare, useCompared } from "../domain/compare";
import { WeightsMark } from "../domain/columns";
import { showRecord, showStory } from "../domain/links";
import { ModelLogo } from "../domain/Logo";
import { BENCH, MODEL_NOUN, blended, valueOf, type Model } from "../domain/model";
import { storiesAbout } from "../domain/newsStore";
import { allModels } from "../domain/store";
import { ctx, dayText, fmt, longDay, pctScore, score, secs, tps, usd } from "../app/fmt";
import { counted } from "../app/plural";
import { useRoute } from "../app/router";
import { Bar } from "./Bar";
import { Field, SectionTitle } from "./fields";

/** 1st, 2nd, 3rd, 11th, 21st. */
export const ordinal = (n: number): string => `${n}${n % 100 >= 11 && n % 100 <= 13 ? "th" : ["th", "st", "nd", "rd"][n % 10] ?? "th"}`;

/** "3rd of 25": a model's place among all models by one figure. */
export function rankText(m: Model, by: (x: Model) => number, highIsBetter = true): string {
  const list = allModels();
  const place = [...list].sort((a, b) => (highIsBetter ? by(b) - by(a) : by(a) - by(b))).findIndex((x) => x.id === m.id) + 1;
  return place > 0 ? `${ordinal(place)} of ${fmt.int(list.length)}` : "";
}

/** The facts of a model, as label and value rows. `show` picks which, so the record page can leave out what its strip says. */
export function ModelFacts({ model: m, show }: { model: Model; show?: readonly string[] }) {
  const rows: [string, string, ReactNode][] = [
    ["weights", "Weights", <WeightsMark model={m} />],
    ["released", "Released", <span className="t-num">{longDay(m.released)}</span>],
    ["index", "Intelligence", <span className="t-num">{score(m.index)} <span className="t-meta">{rankText(m, (x) => x.index)}</span></span>],
    ["price", "Price per M", <span className="t-num">{usd(m.pin)} in, {usd(m.pout)} out</span>],
    ["blended", "Blended", <span className="t-num">{usd(blended(m))} <span className="t-meta">{rankText(m, blended, false)}</span></span>],
    ["speed", "Speed", <span className="t-num">{tps(m.speed)} <span className="t-meta">{rankText(m, (x) => x.speed)}</span></span>],
    ["ttft", "First token", <span className="t-num">{secs(m.ttft)}</span>],
    ["context", "Context", <span className="t-num">{ctx(m.context)} tokens</span>],
    ["value", "Value", <span className="t-num">{score(valueOf(m))} points per $</span>],
    ["setting", "Tested at", <span>{m.setting} reasoning</span>],
  ];
  return (
    <div className="rec-fields">
      {rows.filter(([id]) => !show || show.includes(id)).map(([id, label, value]) => <Field key={id} label={label}>{value}</Field>)}
    </div>
  );
}

/** The six benchmarks as meters against 100, best at the full end. */
export function ModelBenchmarks({ model: m }: { model: Model }) {
  return (
    <div className="rec-bench">
      {BENCH.map((b) => {
        const v = m.bench[b.id];
        return (
          <div key={b.id} className="rec-bench-row">
            <span className="rec-field-label">{b.short}</span>
            {v === null ? <span className="rec-none">No reading</span> : <Bar value={v} max={100} lab={m.lab} label={`${b.name}: ${pctScore(v)}`} />}
            <span className="t-num rec-bench-val">{v === null ? "" : pctScore(v)}</span>
          </div>
        );
      })}
    </div>
  );
}

/** The stories that mention a model, each a doorway to the news. */
export function ModelNews({ model: m }: { model: Model }) {
  const [, go] = useRoute();
  const stories = storiesAbout(m.id);
  if (stories.length === 0) return <p className="rec-none">No stories in the news file</p>;
  return (
    <div className="rec-links">
      {stories.map((s) => (
        <button key={s.id} type="button" className="ctl rec-link rec-story" onClick={() => go(showStory(s.id))}>
          <span className="rec-story-title">{s.title}</span>
          <span className="t-meta t-num">{dayText(s.date)}</span>
        </button>
      ))}
    </div>
  );
}

export function ModelInspector({ model: m }: { model: Model }) {
  const [, go] = useRoute();
  const picked = useCompared();
  const inCompare = picked.includes(m.id);
  return (
    <div className="rec">
      <h3 className="t-heading rec-name">
        <ModelLogo model={m} size="lg" />
        <span>{m.name}</span>
      </h3>
      <div className="rec-actions">
        <Button glyph="expand" onClick={() => go(showRecord(m.id))}>Open page</Button>
        <Button glyph="columns" disabledReason={inCompare ? "Already in compare" : undefined} onClick={() => reportAction({ message: `${m.name} added to compare`, undo: addToCompare([m.id]) })}>Add to compare</Button>
      </div>
      <section className="rec-section" aria-labelledby="ins-props">
        <SectionTitle id="ins-props" meaning="section-properties" />
        <ModelFacts model={m} />
      </section>
      <section className="rec-section" aria-labelledby="ins-bench">
        <SectionTitle id="ins-bench" meaning="section-benchmarks" />
        <ModelBenchmarks model={m} />
      </section>
      <section className="rec-section" aria-labelledby="ins-news">
        <SectionTitle id="ins-news" meaning="section-in-news" />
        <ModelNews model={m} />
      </section>
    </div>
  );
}

/** What the pane shows for several selected models: how many, and their best figures. */
export function ModelSummary({ models }: { models: readonly Model[] }) {
  const best = [...models].sort((a, b) => b.index - a.index)[0];
  const cheapest = [...models].sort((a, b) => blended(a) - blended(b))[0];
  return (
    <div className="rec">
      <h3 className="t-heading">{counted(models.length, MODEL_NOUN)} selected</h3>
      <div className="rec-fields">
        <Field label="Smartest">{best.name}</Field>
        <Field label="Cheapest">{cheapest.name}</Field>
      </div>
      <div className="rec-actions">
        <Button glyph="columns" disabledReason={models.length > 3 ? "Compare holds 3 models" : undefined} onClick={() => reportAction({ message: `${counted(models.length, MODEL_NOUN)} added to compare`, undo: addToCompare(models.map((x) => x.id)) })}>Compare these</Button>
      </div>
    </div>
  );
}
