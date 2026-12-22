// The model list's columns and how one model reads in a row (D-054: numbers right-aligned and tabular, every status through the
// registry). Widths are tokens, never pixels. Priority 1 always shows; 2 steps out first when the list narrows, then 3, so an open
// inspector never squeezes the name. A row says: the logo and the name in strong with the lab as meta, the weights as glyph and word
// (open weights stand out, proprietary is quiet), then the figures that decide: intelligence, price, speed.
import { Mark, type ListColumn, type ListStatusColumn } from "@kit/components";
import { ctx, score, secs, tps, usd } from "../app/fmt";
import { ModelLogo } from "./Logo";
import { blended, valueOf, type Model } from "./model";
import { wordOf } from "./registry";

export const weightsColumn: ListStatusColumn<Model> = {
  header: "Weights",
  meaning: (m) => (m.open ? "open-weights" : "proprietary"),
  sortValue: (m) => (m.open ? 0 : 1),
  // The column only ever shows these two, so it is as wide as "Open weights" and no wider.
  meanings: ["open-weights", "proprietary"],
};

/** The logo and the name in strong, with the lab as one meta fact. The meta gives way first (lists.css), then the name. */
export function TitleCell({ model }: { model: Model }) {
  return (
    <span className="lv-title cell-model">
      <ModelLogo model={model} size="sm" />
      <span className="t-strong lv-title-text">{model.name}</span>
      <span className="t-meta lv-title-meta">{model.lab}</span>
    </span>
  );
}

const num = (text: string) => <>{text}</>;

export const columns: readonly ListColumn<Model>[] = [
  { id: "name", header: "Model", primary: true, width: 5, cell: (m) => <TitleCell model={m} />, text: (m) => m.name, sortValue: (m) => m.name },
  { id: "index", header: "Intelligence", width: "5.5rem", numeric: true, cell: (m) => num(score(m.index)), sortValue: (m) => m.index },
  { id: "price", header: "Price", width: "6rem", numeric: true, priority: 2, cell: (m) => num(usd(blended(m))), sortValue: (m) => blended(m) },
  { id: "speed", header: "Speed", width: "6.5rem", numeric: true, priority: 2, cell: (m) => num(tps(m.speed)), sortValue: (m) => m.speed },
  { id: "ttft", header: "Latency", width: "5.5rem", numeric: true, priority: 3, cell: (m) => num(secs(m.ttft)), sortValue: (m) => m.ttft },
  { id: "value", header: "Value", width: "5rem", numeric: true, priority: 3, cell: (m) => num(score(valueOf(m))), sortValue: (m) => valueOf(m) },
  { id: "context", header: "Context", width: "5rem", numeric: true, priority: 3, cell: (m) => num(ctx(m.context)), sortValue: (m) => m.context },
];

/** The weights as the record and the inspector state them: open weights as glyph and word; proprietary, which is quiet in the
 *  list, as its word, because a detail row states the fact either way. */
export const WeightsMark = ({ model }: { model: Model }) => (model.open ? <Mark meaning="open-weights" /> : <span>{wordOf("proprietary")}</span>);
