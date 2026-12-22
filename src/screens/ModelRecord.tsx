// A model as its own page (D-260): Enter on a row of Models opens it, Esc and the back arrow return to the list with the row selected.
// Four facts under the header (intelligence, price, speed, release), the pager through the list it was opened from, then panels:
// the remaining details, the benchmarks, the stories that mention it and the lab's other models.
import "./record.css";
import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { EmptyState, FitList, Mark, Panel, RecordPage, actionMenuItems, runAction, useActions, type RecordFact, type RecordPager } from "@kit/components";
import { useScreenFixture, type FixtureId } from "@kit/fixtures";
import { modelActions } from "../domain/actions";
import { useCompared } from "../domain/compare";
import { pushRecordAddress, replaceRecordAddress, showModel } from "../domain/links";
import { ModelLogo } from "../domain/Logo";
import { MODEL_NOUN, blended } from "../domain/model";
import { recordNav } from "../domain/recordNav";
import { glyphOf, wordOf } from "../domain/registry";
import { useModels } from "../domain/store";
import { longDay, score, tps, usd } from "../app/fmt";
import { openParam, useRoute } from "../app/router";
import { ModelBenchmarks, ModelFacts, ModelNews, rankText } from "./ModelInspector";

export const MODEL_FIXTURES: readonly FixtureId[] = ["normal", "stress", "empty", "loading"];
const MORE_ROWS = 7;

export function ModelRecord() {
  const fixture = useScreenFixture(MODEL_FIXTURES);
  const [, go] = useRoute();
  const models = useModels();
  const nav = recordNav.use();
  const picked = useCompared();
  const [id, setId] = useState(() => openParam() ?? "");
  const loading = fixture === "loading";

  const model = models.find((m) => m.id === id);
  const ids = useMemo(() => {
    const known = new Set(models.map((m) => m.id));
    return (nav?.ids ?? [...models].sort((a, b) => b.index - a.index).map((m) => m.id)).filter((i) => known.has(i));
  }, [nav, models]);
  const index = ids.indexOf(id);
  const step = (to: number) => {
    const next = ids[to];
    if (next === undefined) return;
    setId(next);
    replaceRecordAddress(next);
  };
  useEffect(() => {
    const sync = () => setId(openParam() ?? "");
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);
  const openOther = (next: string) => {
    if (nav && !nav.ids.includes(next)) recordNav.set(null);
    setId(next);
    pushRecordAddress(next);
  };

  const actions = useMemo(() => modelActions(go), [go]);
  useActions(actions, { targets: () => (model ? [model] : []), group: "Model" });
  const compare = actions.find((a) => a.id === "compare");

  if (!model) {
    return <EmptyState title="This model is not in the atlas" action={{ label: "Back to models", glyph: "arrow-left", run: () => go("/models") }} />;
  }

  const pager: RecordPager | undefined = index < 0 ? undefined : {
    index,
    total: ids.length,
    scope: nav?.scope ?? wordOf("place-models"),
    onPrev: index > 0 ? () => step(index - 1) : undefined,
    onNext: index < ids.length - 1 ? () => step(index + 1) : undefined,
  };
  const facts: RecordFact[] = [
    { id: "index", label: wordOf("metric-index"), value: <span className="t-num">{score(model.index)} <span className="t-meta">{rankText(model, (x) => x.index)}</span></span> },
    { id: "price", label: "Blended price", value: <span className="t-num">{usd(blended(model))} <span className="t-meta">per M</span></span> },
    { id: "speed", label: wordOf("metric-speed"), value: <span className="t-num">{tps(model.speed)}</span> },
    { id: "released", label: wordOf("metric-released"), value: <span className="t-num">{longDay(model.released)}</span> },
  ];
  const lab = models.filter((m) => m.lab === model.lab && m.id !== model.id).sort((a, b) => b.index - a.index);
  const panelState = loading ? "loading" : "ready";

  return (
    <RecordPage
      title={model.name}
      status={<Mark meaning={model.open ? "open-weights" : "proprietary"} showWord={false} />}
      back={{ label: "Back to models", run: () => go(showModel(model.id)) }}
      action={
        compare
          ? { id: "compare", label: compare.label, glyph: compare.glyph, keys: compare.keys, disabledReason: picked.includes(model.id) ? "Already in compare" : undefined, run: () => void runAction(compare, [model]) }
          : undefined
      }
      menu={() => actionMenuItems(actions, [model])}
      facts={facts}
      pager={pager}
    >
      <div className="rp-grid">
        <Panel id="props" glyph={glyphOf("section-properties")} title={wordOf("section-properties")} state={panelState}>
          <div className="panel-pad">
            <div className="rp-who">
              <ModelLogo model={model} size="lg" />
              <span>
                <span className="t-strong">{model.lab}</span>
                <span className="t-meta"> released {longDay(model.released)}</span>
              </span>
            </div>
            <ModelFacts model={model} show={["weights", "price", "blended", "ttft", "context", "value", "setting"]} />
          </div>
        </Panel>
        <Panel id="bench" glyph={glyphOf("section-benchmarks")} title={wordOf("section-benchmarks")} meta="percent correct" state={panelState}>
          <div className="panel-pad">
            <ModelBenchmarks model={model} />
          </div>
        </Panel>
        <Panel id="news" glyph={glyphOf("section-in-news")} title={wordOf("section-in-news")} state={panelState}>
          <div className="panel-pad">
            <ModelNews model={model} />
          </div>
        </Panel>
        <Panel id="lab" glyph={glyphOf("section-lab")} title={`${wordOf("section-lab")} ${model.lab}`} count={lab.length} state={panelState} className={lab.length > 0 ? "rp-more" : undefined} style={lab.length > 0 ? ({ "--rows": Math.min(lab.length, MORE_ROWS) } as CSSProperties) : undefined}>
          {lab.length > 0 ? (
            <FitList
              items={lab}
              noun={MODEL_NOUN}
              row={(m) => (
                <button type="button" className="ctl rp-sibling" onClick={() => openOther(m.id)}>
                  <ModelLogo model={m} size="sm" />
                  <span className="rp-sibling-title">{m.name}</span>
                  <span className="t-meta t-num rp-sibling-due">{score(m.index)}</span>
                </button>
              )}
            />
          ) : (
            <p className="panel-pad rec-none">No other {model.lab} models in the atlas</p>
          )}
        </Panel>
      </div>
    </RecordPage>
  );
}
