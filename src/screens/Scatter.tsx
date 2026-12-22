// canon-gap: the kit's charts have no scatter plot (Line, Bars, Ring, Heatmap, Spark). Intelligence against price is the one question
// this app exists for, so it is drawn here with the kit's chart tokens: series tones for the two groups, the baseline and faint ink for
// the axes, meta text for the ticks. Each dot is a button that opens the model, in its lab's colour, hollow for open weights (shape, not
// only colour, says which); the strongest models are named in place, the rest by their accessible name and on focus or hover. It draws
// at its own measured width, so it never scales text. On the view's first visit the dots rise in with the list stagger (D-075).
import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { motion } from "motion/react";
import { listItem, useFirstVisit } from "@kit/motion";
import { labHue, labStyle } from "../domain/labColour";
import { blended, labsOf, type Model } from "../domain/model";
import { score, usd } from "../app/fmt";

const TICKS = [0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50];

type Placed = { m: Model; x: number; y: number };

/** Names the strongest dots where there is room: right of the dot, else left, else not at all. */
function labelsFor(points: Placed[], width: number, charW: number): { m: Model; x: number; y: number; end: boolean }[] {
  const taken: { x0: number; x1: number; y0: number; y1: number }[] = points.map((p) => ({ x0: p.x - 6, x1: p.x + 6, y0: p.y - 6, y1: p.y + 6 }));
  const out: { m: Model; x: number; y: number; end: boolean }[] = [];
  const hit = (b: { x0: number; x1: number; y0: number; y1: number }) => taken.some((t) => b.x0 < t.x1 && b.x1 > t.x0 && b.y0 < t.y1 && b.y1 > t.y0);
  for (const p of [...points].sort((a, b) => b.m.index - a.m.index)) {
    const w = p.m.name.length * charW;
    const right = { x0: p.x + 9, x1: p.x + 9 + w, y0: p.y - 8, y1: p.y + 8 };
    const left = { x0: p.x - 9 - w, x1: p.x - 9, y0: p.y - 8, y1: p.y + 8 };
    if (right.x1 < width - 4 && !hit(right)) {
      taken.push(right);
      out.push({ m: p.m, x: p.x + 9, y: p.y, end: false });
    } else if (left.x0 > 44 && !hit(left)) {
      taken.push(left);
      out.push({ m: p.m, x: p.x - 9, y: p.y, end: true });
    }
  }
  return out;
}

export function Scatter({ models, onOpen, label }: { models: readonly Model[]; onOpen(m: Model): void; label: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [focus, setFocus] = useState<string | null>(null);
  const first = useFirstVisit("overview-scatter");
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setWidth(Math.round(el.clientWidth)));
    ro.observe(el);
    setWidth(Math.round(el.clientWidth));
    return () => ro.disconnect();
  }, []);

  const narrow = width < 520;
  const height = narrow ? 300 : 340;
  const pad = { t: 16, r: 12, b: 34, l: 40 };
  const plot = useMemo(() => {
    if (width === 0 || models.length === 0) return null;
    const prices = models.map(blended);
    const x0 = Math.log10(Math.min(...prices) / 1.4);
    const x1 = Math.log10(Math.max(...prices) * 1.4);
    const top = Math.ceil(Math.max(...models.map((m) => m.index)) / 10) * 10 + 5;
    const X = (v: number) => pad.l + ((Math.log10(v) - x0) / (x1 - x0)) * (width - pad.l - pad.r);
    const Y = (v: number) => pad.t + (1 - v / top) * (height - pad.t - pad.b);
    const points: Placed[] = models.map((m) => ({ m, x: X(blended(m)), y: Y(m.index) }));
    const xt = TICKS.filter((t) => Math.log10(t) >= x0 && Math.log10(t) <= x1).filter((_, i) => !narrow || i % 2 === 0);
    const yt: number[] = [];
    for (let v = 0; v <= top; v += 20) yt.push(v);
    return { X, Y, points, xt, yt, labels: labelsFor(points, width, narrow ? 6.4 : 6.8).slice(0, narrow ? 6 : 12) };
  }, [width, models, height, narrow, pad.l, pad.r, pad.t, pad.b]);

  return (
    <div ref={box} className="sc">
      <svg className="sc-svg" width={width} height={height} role="group" aria-label={label}>
        {plot ? (
          <>
            {plot.yt.map((v) => (
              <g key={`y${v}`}>
                <line className="sc-grid" x1={pad.l} x2={width - pad.r} y1={plot.Y(v)} y2={plot.Y(v)} />
                <text className="sc-tick" x={pad.l - 8} y={plot.Y(v) + 4} textAnchor="end">{v}</text>
              </g>
            ))}
            {plot.xt.map((v) => (
              <text key={`x${v}`} className="sc-tick" x={plot.X(v)} y={height - pad.b + 18} textAnchor="middle">{usd(v)}</text>
            ))}
            <line className="sc-base" x1={pad.l} x2={width - pad.r} y1={height - pad.b} y2={height - pad.b} />
            {plot.labels.map((l) => (
              <text key={`l${l.m.id}`} className="sc-label" data-on={focus === l.m.id ? "" : undefined} x={l.x} y={l.y + 4} textAnchor={l.end ? "end" : "start"}>{l.m.name}</text>
            ))}
            {plot.points.map((p, n) => (
              <motion.g
                key={p.m.id}
                {...listItem(n, first)}
                className="sc-dot lab"
                style={labStyle(p.m.lab)}
                data-open={p.m.open ? "" : undefined}
                data-on={focus === p.m.id ? "" : undefined}
                tabIndex={0}
                role="button"
                aria-label={`${p.m.name}, intelligence ${score(p.m.index)}, ${usd(blended(p.m))} per million tokens`}
                onClick={() => onOpen(p.m)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onOpen(p.m);
                  }
                }}
                onPointerEnter={() => setFocus(p.m.id)}
                onPointerLeave={() => setFocus(null)}
                onFocus={() => setFocus(p.m.id)}
                onBlur={() => setFocus(null)}
              >
                <circle className="sc-hit" cx={p.x} cy={p.y} r={12} />
                <circle className="sc-mark" cx={p.x} cy={p.y} r={5.5} />
              </motion.g>
            ))}
          </>
        ) : null}
      </svg>
      <div className="sc-foot">
        {labsOf(models).sort((a, b) => labHue(a) - labHue(b)).map((lab) => (
          <span key={lab} className="sc-key lab" style={labStyle(lab)}><span className="swatch" aria-hidden="true" />{lab}</span>
        ))}
        <span className="sc-key"><span className="sc-ring" aria-hidden="true" />Open weights</span>
      </div>
      <p className="t-meta sc-axis">Blended price per million tokens, log scale. Up and to the left is better value.</p>
      <p className="t-meta sc-read" aria-live="polite">
        {focus ? (() => {
          const m = models.find((x) => x.id === focus);
          return m ? `${m.name}: intelligence ${score(m.index)}, ${usd(blended(m))} per million tokens` : "";
        })() : ""}
      </p>
    </div>
  );
}
