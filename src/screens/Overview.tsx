// "Overview": the field at a glance, one screen that answers one question: which models lead, and what do they cost? A band of eight
// figure tiles in 4 x 2, intelligence against price as the main chart, the smartest, best value and fastest models ranked with thin
// meters, the latest news, the newest releases and the labs. The canvas scrolls (D-260, 8); the shell never does. Every panel takes one
// span class (ov-full, ov-wide, ov-side, ov-half) and a FitList panel also ov-list: SCAFFOLD.md, "Overview grid".
import { useMemo } from "react";
import { FitList, HeaderSlot, KpiBand, Panel, type KpiCell, type PanelState } from "@kit/components";
import { useScreenFixture, type FixtureId } from "@kit/fixtures";
import { DATA_AS_OF } from "../domain/data";
import { showLab, showRecord, showStory } from "../domain/links";
import { ModelLogo } from "../domain/Logo";
import { MODEL_NOUN, STORY_NOUN, blended, labsOf, valueOf, type Model } from "../domain/model";
import { useNews } from "../domain/newsStore";
import { glyphOf, wordOf } from "../domain/registry";
import { useModels } from "../domain/store";
import { dayText, fmt, longDay, score, tps, usd } from "../app/fmt";
import { useRoute } from "../app/router";
import { LabBars, NamedMeters, type NamedMeter } from "./NamedMeters";
import { Scatter } from "./Scatter";
import { Hero } from "../look/Hero";
import { Leaders } from "../look/Leaders";
import { LabStrip } from "../look/LabStrip";

export const OVERVIEW_FIXTURES: readonly FixtureId[] = ["normal", "stress", "empty", "loading", "unauthorised", "rejected"];

const stateOf = (f: FixtureId): PanelState => (f === "loading" ? "loading" : f === "empty" ? "empty" : f === "unauthorised" ? "unauthorised" : f === "rejected" ? "rejected" : "ready");
const median = (v: readonly number[]) => {
  const s = [...v].sort((a, b) => a - b);
  return s.length === 0 ? 0 : s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2;
};
const RANK_ROWS = 6;

export function Overview() {
  const fixture = useScreenFixture(OVERVIEW_FIXTURES);
  const models = useModels();
  const stories = useNews();
  const [, go] = useRoute();
  const state = stateOf(fixture);
  const loading = state === "loading";
  const open = (m: Model) => go(showRecord(m.id));

  const o = useMemo(() => {
    if (models.length === 0) return null;
    const byIndex = [...models].sort((a, b) => b.index - a.index);
    const lead = byIndex[0];
    const bestOpen = byIndex.find((m) => m.open);
    const cheap = [...models].sort((a, b) => blended(a) - blended(b))[0];
    const fast = [...models].sort((a, b) => b.speed - a.speed)[0];
    const month = DATA_AS_OF.slice(0, 7);
    const recent = [...models].sort((a, b) => b.released.localeCompare(a.released));
    const thisMonth = recent.filter((m) => m.released.startsWith(month));
    const labs = labsOf(models).map((lab) => ({ lab, best: Math.max(...models.filter((m) => m.lab === lab).map((m) => m.index)) })).sort((a, b) => b.best - a.best);
    return { byIndex, lead, bestOpen, cheap, fast, recent, thisMonth, labs, open: models.filter((m) => m.open).length };
  }, [models]);

  const result =
    state === "empty" ? { title: "No models in the atlas" }
    : state === "unauthorised" ? { title: "No access to this data", action: { label: "Request access", glyph: "lock" as const, run: () => undefined } }
    : state === "rejected" ? { detail: "The source refused this view.", action: { label: "Try again", glyph: "retry" as const, run: () => undefined } }
    : undefined;

  const cells: KpiCell[] = o
    ? [
        { id: "count", label: wordOf("metric-count"), icon: glyphOf("metric-count"), value: models.length, format: fmt.int, reserve: "999", meter: { split: [{ id: "closed", label: wordOf("proprietary"), value: models.length - o.open, tone: 1 }, { id: "open", label: wordOf("open-weights"), value: o.open, tone: 2 }] }, caption: "Proprietary and open weights", onOpen: () => go("/models") },
        { id: "labs", label: wordOf("metric-labs"), icon: glyphOf("metric-labs"), value: o.labs.length, format: fmt.int, reserve: "99", caption: "Behind the models" },
        { id: "top", label: wordOf("metric-index"), icon: glyphOf("metric-index"), value: o.lead.index, format: score, reserve: "99.9", round: false, caption: o.lead.name, onOpen: () => open(o.lead) },
        { id: "gap", label: wordOf("metric-gap"), icon: glyphOf("metric-gap"), value: o.bestOpen ? o.lead.index - o.bestOpen.index : null, format: (n) => `${score(n)} pts`, reserve: "99.9 pts", round: false, caption: o.bestOpen ? `Best open, ${o.bestOpen.name}` : "No open model" },
        { id: "cheap", label: "Cheapest", icon: glyphOf("section-value"), value: blended(o.cheap), format: usd, reserve: "$9.99", round: false, caption: o.cheap.name, onOpen: () => open(o.cheap) },
        { id: "price", label: wordOf("metric-price"), icon: glyphOf("metric-price"), value: median(models.map(blended)), format: usd, reserve: "$99.99", round: false, caption: "Median blended per M" },
        { id: "speed", label: wordOf("metric-speed"), icon: glyphOf("metric-speed"), value: o.fast.speed, format: tps, reserve: "999 tok/s", caption: `Fastest, ${o.fast.name}`, onOpen: () => open(o.fast) },
        { id: "new", label: wordOf("section-releases"), icon: glyphOf("section-releases"), value: o.thisMonth.length, format: fmt.int, reserve: "99", caption: o.recent[0] ? `Newest, ${o.recent[0].name}` : "None this month" },
      ]
    : [];

  const ranked = (list: Model[], value: (m: Model) => number, text: (m: Model) => string): NamedMeter[] =>
    list.slice(0, RANK_ROWS).map((m) => ({ model: m, value: value(m), text: text(m) }));

  return (
    <>
      <HeaderSlot slot="status">
        <span className="t-meta">Data from {longDay(DATA_AS_OF)}</span>
      </HeaderSlot>
      <Hero
        lines={["model", "atlas"]}
        label="Model Atlas"
        aside={
          <>
            <p className="hero-name"><strong>{models.length} models, {labsOf(models).length} labs</strong>one clear view</p>
            <p className="hero-lede">Intelligence, price and speed of today&apos;s AI models, measured and compared.</p>
            <div className="hero-actions">
              <button type="button" className="hero-btn" onClick={() => go("/models")}>Explore models</button>
              <button type="button" className="hero-btn" data-ghost="" onClick={() => go("/finder")}>Find yours</button>
            </div>
          </>
        }
      />
      {o ? <LabStrip labs={o.labs.map((l) => l.lab)} countOf={(lab) => models.filter((m) => m.lab === lab).length} onOpen={(lab) => go(showLab(lab))} /> : null}
      {o ? <Leaders models={o.byIndex.slice(0, 5)} onOpen={open} /> : null}
      <div className="ov-grid">
        <Panel id="field" glyph={glyphOf("place-overview")} title="The field in figures" frame="section" meta={`Artificial Analysis and models.dev, ${longDay(DATA_AS_OF)}`} state={state} result={result} className="ov-full">
          <KpiBand label="The field in figures" layout="tiles" cells={cells} pending={loading} />
        </Panel>

        <Panel id="chart" glyph={glyphOf("section-chart")} title={wordOf("section-chart")} meta={o ? `${o.lead.name} leads at ${score(o.lead.index)}` : undefined} link={{ label: "Open Models", run: () => go("/models") }} state={state} result={result} className="ov-wide">
          <div className="panel-pad">
            <Scatter models={models} onOpen={open} label="Intelligence index against blended price per million tokens, one dot per model" />
          </div>
        </Panel>

        <Panel id="top" glyph={glyphOf("section-top")} title={wordOf("section-top")} meta="intelligence index" state={state} result={result} className="ov-side">
          <div className="panel-pad">
            <NamedMeters label="The models with the highest intelligence index" items={o ? ranked(o.byIndex, (m) => m.index, (m) => score(m.index)) : []} onOpen={open} visit="overview-top" />
          </div>
        </Panel>

        <Panel id="value" glyph={glyphOf("section-value")} title={wordOf("section-value")} meta="points per dollar" state={state} result={result} className="ov-side">
          <div className="panel-pad">
            <NamedMeters label="The models with the most intelligence per dollar" items={o ? ranked([...models].sort((a, b) => valueOf(b) - valueOf(a)), valueOf, (m) => score(valueOf(m))) : []} onOpen={open} visit="overview-value" />
          </div>
        </Panel>

        <Panel id="fast" glyph={glyphOf("section-fast")} title={wordOf("section-fast")} meta="output tokens per second" state={state} result={result} className="ov-side">
          <div className="panel-pad">
            <NamedMeters label="The fastest models" items={o ? ranked([...models].sort((a, b) => b.speed - a.speed), (m) => m.speed, (m) => tps(m.speed)) : []} onOpen={open} visit="overview-fast" />
          </div>
        </Panel>

        <Panel id="news" glyph={glyphOf("section-latest")} title={wordOf("section-latest")} count={state === "ready" ? stories.length : undefined} link={{ label: "Open News", run: () => go("/news") }} state={state} result={result} className="ov-side ov-list">
          <FitList
            items={stories}
            noun={STORY_NOUN}
            row={(s) => (
              <button type="button" className="ctl ov-row ov-story" onClick={() => go(showStory(s.id))}>
                <span className="t-body ov-row-title">{s.title}</span>
                <span className="t-meta t-num ov-row-due">{dayText(s.date)}</span>
              </button>
            )}
            onOpen={() => go("/news")}
          />
        </Panel>

        <Panel id="releases" glyph={glyphOf("section-releases")} title={wordOf("section-releases")} count={state === "ready" && o ? o.recent.length : undefined} state={state} result={result} className="ov-half ov-list">
          <FitList
            items={o?.recent ?? []}
            noun={MODEL_NOUN}
            row={(m) => (
              <button type="button" className="ctl ov-row" onClick={() => open(m)}>
                <ModelLogo model={m} size="sm" />
                <span className="t-body ov-row-title">{m.name}</span>
                <span className="t-meta ov-row-aside">{usd(m.pin)} in, {usd(m.pout)} out</span>
                <span className="t-meta t-num ov-row-due">{dayText(m.released)}</span>
              </button>
            )}
            onOpen={() => go("/models")}
          />
        </Panel>

        <Panel id="labs" glyph={glyphOf("metric-labs")} title="Best model per lab" meta="intelligence index" state={state} result={result} className="ov-half">
          <div className="panel-pad">
            <LabBars label="The best intelligence index of each lab" items={o ? o.labs.map((l) => ({ lab: l.lab, value: l.best })) : []} format={score} visit="overview-labs" />
          </div>
        </Panel>
      </div>
    </>
  );
}
