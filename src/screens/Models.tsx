// "Models", the working surface (D-254, D-260): a list with an inspector. Above the list a band of four figures and, on a tall canvas,
// the models released this month; then a toolbar with the weights filter as a segmented control, a Filters menu for the labs and the
// search; a full-height list on the left and the selected model's detail on the right. Enter opens the model as its own page. The
// keys, menus, bulk bar, sorting and the pane come from ListInspector; this file says what the rows, filters, figures and inspector are.
import "./lists.css";
import { useEffect, useMemo, useState } from "react";
import { FilterMenu, HeaderSlot, KpiBand, ListContext, ListInspector, NextList, NextRow, Segmented, type FilterGroup, type ListInspectorProps, type ListSort } from "@kit/components";
import { useScreenFixture, type FixtureId } from "@kit/fixtures";
import { modelActions } from "../domain/actions";
import { columns, weightsColumn } from "../domain/columns";
import { DATA_AS_OF } from "../domain/data";
import { modelFigures } from "../domain/listFigures";
import { showRecord } from "../domain/links";
import { ModelLogo } from "../domain/Logo";
import { MODEL_NOUN, labsOf, type Model } from "../domain/model";
import { recordNav } from "../domain/recordNav";
import { glyphOf, wordOf } from "../domain/registry";
import { useModels } from "../domain/store";
import { dayText, fmt, longDay } from "../app/fmt";
import { filterParam, openParam, useRoute } from "../app/router";
import { store } from "../app/session";
import { SearchField } from "../app/SearchField";
import { readingAt } from "../app/sync";
import { ModelInspector, ModelSummary } from "./ModelInspector";

export const MODELS_FIXTURES: readonly FixtureId[] = ["normal", "stress", "empty", "loading", "stale", "unreachable", "unauthorised", "rejected"];

type Tab = "all" | "open" | "closed";
const TABS: readonly { id: Tab; label: string }[] = [
  { id: "all", label: "All" },
  { id: "open", label: wordOf("open-weights") },
  { id: "closed", label: wordOf("proprietary") },
];

/** The list's view, kept while a model's own page is open so Esc comes back to the same list. */
type View = { tab: Tab; labs: string[]; query: string; sort: ListSort };
export const modelsView = store<View>({ tab: "all", labs: [], query: "", sort: { id: "index", dir: "desc" } });

const matches = (m: Model, q: string): boolean => !q || `${m.name} ${m.lab}`.toLowerCase().includes(q);

export function Models() {
  const fixture = useScreenFixture(MODELS_FIXTURES);
  const [, go] = useRoute();
  const all = useModels();
  const back = modelsView.get();
  const [tab, setTab] = useState<Tab>(back.tab);
  const [labs, setLabs] = useState<string[]>(() => {
    const asked = filterParam("lab");
    return asked.length ? asked : back.labs;
  });
  const [query, setQuery] = useState(back.query);
  const [sort, setSort] = useState<ListSort>(back.sort);
  const [pick, setPick] = useState<{ id: string; n: number } | null>(null);
  useEffect(() => modelsView.set({ tab, labs, query, sort }), [tab, labs, query, sort]);

  const q = query.trim().toLowerCase();
  const rows = useMemo(
    () => all.filter((m) => (tab === "all" || (tab === "open") === m.open) && (labs.length === 0 || labs.includes(m.lab)) && matches(m, q)),
    [all, tab, labs, q],
  );
  const filtered = tab !== "all" || labs.length > 0 || q !== "";
  const clear = () => {
    setTab("all");
    setLabs([]);
    setQuery("");
  };

  const actions = useMemo(() => modelActions(go), [go]);

  const at = readingAt(fixture);
  const time = at === null ? "" : fmt.time(new Date(at));
  const banner = fixture === "unreachable" ? { meaning: "unreachable" as const, text: `Data from ${time}, no connection` } : fixture === "stale" ? { meaning: "stale" as const, text: `Data from ${time}, not refreshed yet` } : null;
  const state: ListInspectorProps<Model>["state"] = fixture === "loading" ? "loading" : fixture === "unauthorised" ? "unauthorised" : fixture === "rejected" ? "rejected" : "ready";
  const shown = state === "ready" ? rows : [];

  const figures = useMemo(() => modelFigures(all, DATA_AS_OF), [all]);
  const reveal = (m: Model) => {
    if (!rows.some((r) => r.id === m.id)) clear();
    setPick({ id: m.id, n: Date.now() });
  };
  const context =
    (state === "ready" || state === "loading") && all.length > 0 ? (
      <ListContext
        band={<KpiBand layout="tiles" label="The models in figures" cells={figures.cells} pending={state === "loading"} />}
        next={
          figures.recent.length > 0 && state === "ready" ? (
            <NextList
              title="This month"
              glyph={glyphOf("section-releases")}
              items={figures.recent}
              noun={MODEL_NOUN}
              row={(m) => <NextRow title={m.name} meta={<span className="cell-model"><ModelLogo model={m} size="sm" />{m.lab}</span>} trailing={<span className="t-meta t-num">{dayText(m.released)}</span>} onClick={() => reveal(m)} />}
            />
          ) : undefined
        }
      />
    ) : undefined;

  const groups: FilterGroup[] = [{ id: "lab", axis: "Lab", options: labsOf(all).map((l) => ({ id: l, label: l })), value: labs, onChange: setLabs, multiple: true }];
  const filters = (
    <>
      <Segmented<Tab> label="Weights" value={tab} onChange={setTab} options={TABS} />
      <div className="ws-filters-end">
        <FilterMenu groups={groups} resultCount={rows.length} />
        <SearchField value={query} onChange={setQuery} label="Search models" placeholder="Search" />
      </div>
    </>
  );

  return (
    <>
      <HeaderSlot slot="status">
        <span className="t-meta">Data from {longDay(DATA_AS_OF)}</span>
      </HeaderSlot>
      <ListInspector<Model>
        title="Models"
        heading={false}
        noun="models"
        rows={shown}
        getId={(m) => m.id}
        columns={columns}
        status={weightsColumn}
        count={rows.length}
        filters={filters}
        context={context}
        actions={actions}
        actionGroup="Model"
        storageKey="atlas-inspector-models"
        state={state}
        banner={banner}
        initialSelection={openParam() ?? "first"}
        select={pick}
        defaultSort={back.sort}
        onSortChange={setSort}
        inspectorTitle={(m) => m.lab}
        inspector={(m) => <ModelInspector model={m} />}
        summary={(ms) => <ModelSummary models={ms} />}
        onOpen={(m, list) => {
          recordNav.set({ ids: list.map((r) => r.id), scope: tab !== "all" ? TABS.find((x) => x.id === tab)?.label : labs.length === 1 ? labs[0] : undefined });
          go(showRecord(m.id));
        }}
        empty={filtered ? { title: "No models match", action: { label: "Clear filters", glyph: "close", run: clear } } : { title: "No models yet" }}
        result={{
          action: { label: fixture === "unauthorised" ? "Request access" : "Try again", glyph: fixture === "unauthorised" ? "lock" : "retry", run: () => undefined },
          detail: fixture === "rejected" ? "The source refused this list. Try fewer filters." : undefined,
        }}
      />
    </>
  );
}
