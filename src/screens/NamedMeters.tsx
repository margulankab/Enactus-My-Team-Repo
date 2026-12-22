// A ranked list of models: the logo and the name, a thin meter against the largest, and the figure at the end. RankList and Bars give
// their labels a two-word budget (D-140) for short category names; a model's name is a proper noun of three or four words, so a
// list of models is drawn as rows of their own with the kit's Meter. Each row is a doorway to the model.
import { Meter } from "@kit/components";
import { ModelLogo } from "../domain/Logo";
import type { Model } from "../domain/model";

export type NamedMeter = { model: Model; value: number; text: string };

export function NamedMeters({ items, label, onOpen }: { items: readonly NamedMeter[]; label: string; onOpen(m: Model): void }) {
  const max = Math.max(...items.map((i) => Math.abs(i.value)), 0) || 1;
  return (
    <ol className="nm-list" aria-label={label}>
      {items.map((i) => (
        <li key={i.model.id}>
          <button type="button" className="ctl nm-row" onClick={() => onOpen(i.model)}>
            <span className="nm-name">
              <ModelLogo model={i.model} size="sm" />
              <span className="nm-text">{i.model.name}</span>
            </span>
            <span className="t-num nm-val">{i.text}</span>
            <Meter value={Math.abs(i.value)} limit={max} good="none" label={`${i.model.name}: ${i.text}`} className="nm-meter" />
          </button>
        </li>
      ))}
    </ol>
  );
}
