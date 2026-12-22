// Ranked lists drawn as rows of their own. RankList and Bars give their labels a two-word budget (D-140) for short category names; a
// model's name is a proper noun of three or four words, so a list of models is drawn here: the logo and the name, the figure at the
// end (a Figure, so it rolls when the value changes, D-078), and a bar in the lab's colour that grows on the view's first visit
// with the list stagger (D-075). Each row is a doorway.
import { motion } from "motion/react";
import { Figure } from "@kit/components";
import { listItem, useFirstVisit } from "@kit/motion";
import { LabLogo, ModelLogo } from "../domain/Logo";
import type { Model } from "../domain/model";
import { Bar } from "./Bar";

export type NamedMeter = { model: Model; value: number; text: string; format?: (n: number) => string };

export function NamedMeters({ items, label, onOpen, visit }: { items: readonly NamedMeter[]; label: string; onOpen(m: Model): void; visit: string }) {
  const first = useFirstVisit(visit);
  const max = Math.max(...items.map((i) => Math.abs(i.value)), 0) || 1;
  return (
    <ol className="nm-list" aria-label={label}>
      {items.map((i, n) => (
        <motion.li key={i.model.id} layout="position" {...listItem(n, first)}>
          <button type="button" className="ctl nm-row" onClick={() => onOpen(i.model)}>
            <span className="nm-name">
              <ModelLogo model={i.model} size="sm" />
              <span className="nm-text">{i.model.name}</span>
            </span>
            <span className="t-num nm-val">{i.format ? <Figure value={i.value} format={i.format} round={false} label={i.model.name} /> : i.text}</span>
            <span className="nm-meter"><Bar value={Math.abs(i.value)} max={max} lab={i.model.lab} first={first} index={n} label={`${i.model.name}: ${i.text}`} /></span>
          </button>
        </motion.li>
      ))}
    </ol>
  );
}

/** The best figure of each lab, as rows with the lab's logo and a bar in its colour. */
export function LabBars({ items, label, format, visit }: { items: readonly { lab: string; value: number }[]; label: string; format(n: number): string; visit: string }) {
  const first = useFirstVisit(visit);
  const max = Math.max(...items.map((i) => i.value), 0) || 1;
  return (
    <ol className="nm-list lb-list" aria-label={label}>
      {items.map((i, n) => (
        <motion.li key={i.lab} className="lb-row" {...listItem(n, first)}>
          <span className="nm-name">
            <LabLogo lab={i.lab} size="sm" />
            <span className="nm-text">{i.lab}</span>
          </span>
          <Bar value={i.value} max={max} lab={i.lab} first={first} index={n} label={`${i.lab}: ${format(i.value)}`} />
          <span className="t-num nm-val">{format(i.value)}</span>
        </motion.li>
      ))}
    </ol>
  );
}
