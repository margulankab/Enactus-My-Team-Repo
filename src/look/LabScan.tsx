// "lab scan": a heads-up readout of one lab at a time on a pane of liquid glass. Left, every lab; centre, a ring gauge of the lab's
// best intelligence score against the field's leader; right, six readouts (models, open weights, cheapest, fastest, longest
// context, newest), each with a bar against the field's best; below, every model of the lab and one sentence on where it stands.
// It steps through the labs on its own until someone points at it or picks one. Numbers count to their new value, the ring
// fills, a scan line sweeps the pane on each change, and coloured liquid drifts behind the glass in the lab's colour.
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { LabLogo, ModelLogo } from "../domain/Logo";
import { labHue } from "../domain/labColour";
import { blended, labsOf, type Model } from "../domain/model";
import { ctx, dayText, score, tps, usd } from "../app/fmt";
import { Words } from "./Hero";

const CYCLE_MS = 5200;
const SCALE = 70;

type LabFacts = {
  lab: string;
  models: Model[];
  best: Model;
  open: number;
  cheapest: Model;
  fastest: Model;
  longest: Model;
  newest: Model;
};

function factsOf(lab: string, all: readonly Model[]): LabFacts {
  const models = all.filter((m) => m.lab === lab).sort((a, b) => b.index - a.index);
  const by = (f: (m: Model) => number, low = false) => [...models].sort((a, b) => (low ? f(a) - f(b) : f(b) - f(a)))[0];
  return {
    lab,
    models,
    best: models[0],
    open: models.filter((m) => m.open).length,
    cheapest: by(blended, true),
    fastest: by((m) => m.speed),
    longest: by((m) => m.context),
    newest: by((m) => Date.parse(m.released)),
  };
}

/** A number that counts from its previous value to the new one. */
function useCount(value: number, ms = 750): number {
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.motion === "reduced";
    const start = from.current;
    if (reduced || start === value) {
      from.current = value;
      setShown(value);
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / ms);
      const e = 1 - Math.pow(1 - p, 4);
      const v = start + (value - start) * e;
      from.current = v;
      setShown(v);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, ms]);
  return shown;
}

function Count({ value, format }: { value: number; format(n: number): string }) {
  return <>{format(useCount(value))}</>;
}

export function LabScan({ models, onOpenModel, onOpenLab }: { models: readonly Model[]; onOpenModel(m: Model): void; onOpenLab(lab: string): void }) {
  const labs = useMemo(() => {
    const list = labsOf(models).map((l) => factsOf(l, models));
    return list.sort((a, b) => b.best.index - a.best.index);
  }, [models]);
  const field = useMemo(
    () => ({
      lead: Math.max(...models.map((m) => m.index)),
      maxCount: Math.max(...labs.map((l) => l.models.length)),
      minPrice: Math.min(...models.map(blended)),
      maxPrice: Math.max(...models.map(blended)),
      maxSpeed: Math.max(...models.map((m) => m.speed)),
      maxCtx: Math.max(...models.map((m) => m.context)),
    }),
    [models, labs],
  );

  const [at, setAt] = useState(0);
  const [auto, setAuto] = useState(true);
  const [hold, setHold] = useState(false);
  const [scan, setScan] = useState(0);

  useEffect(() => {
    if (!auto || hold) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;
    const id = window.setTimeout(() => setAt((i) => (i + 1) % labs.length), CYCLE_MS);
    return () => window.clearTimeout(id);
  }, [at, auto, hold, labs.length]);
  useEffect(() => setScan((n) => n + 1), [at]);

  const f = labs[at];
  if (!f) return null;
  const hue = labHue(f.lab);
  const gap = field.lead - f.best.index;
  const ring = f.best.index / SCALE;
  const priceShare = 1 - (Math.log(blended(f.cheapest)) - Math.log(field.minPrice)) / (Math.log(field.maxPrice) - Math.log(field.minPrice) || 1);
  const rows: { label: string; value: number; format(n: number): string; share: number; note: string }[] = [
    { label: "Models", value: f.models.length, format: (n) => String(Math.round(n)), share: f.models.length / field.maxCount, note: `${f.open} open weights` },
    { label: "Cheapest", value: blended(f.cheapest), format: usd, share: Math.max(0.04, priceShare), note: f.cheapest.name },
    { label: "Fastest", value: f.fastest.speed, format: (n) => tps(Math.round(n)), share: f.fastest.speed / field.maxSpeed, note: f.fastest.name },
    { label: "Longest context", value: f.longest.context, format: (n) => ctx(Math.round(n)), share: f.longest.context / field.maxCtx, note: f.longest.name },
  ];
  const sentence =
    gap === 0
      ? `${f.lab} leads the field with ${f.best.name}.`
      : `${f.lab}'s best, ${f.best.name}, is ${score(gap)} points behind the leader${f.open ? `, and ${f.open} of its ${f.models.length} models ship open weights` : ""}.`;

  return (
    <section className="scan" aria-label="Lab scan" style={{ "--scan-h": hue } as CSSProperties}>
      <div className="scan-head">
        <Words lines={["lab", "scan"]} className="hero-words scan-words" />
        <p className="scan-lede">Every lab at a glance: its best score, how many models it ships, and where it is cheapest, fastest and longest.</p>
      </div>
      <div className="scan-wrap" onPointerEnter={() => setHold(true)} onPointerLeave={() => setHold(false)} onFocusCapture={() => setHold(true)} onBlurCapture={() => setHold(false)}>
        <div className="scan-liquid" aria-hidden="true">
          <span className="blob b1" />
          <span className="blob b2" />
          <span className="blob b3" />
        </div>
        <div className="glass scan-pane">
          <span className="hud-corner tl" aria-hidden="true" />
          <span className="hud-corner tr" aria-hidden="true" />
          <span className="hud-corner bl" aria-hidden="true" />
          <span className="hud-corner br" aria-hidden="true" />
          <span className="hud-sweep" key={scan} aria-hidden="true" />

          <div className="hud-bar">
            <span className="hud-tag">
              <span className="hud-dot" data-live={auto && !hold ? "" : undefined} />
              lab {String(at + 1).padStart(2, "0")} / {String(labs.length).padStart(2, "0")}
            </span>
            <span className="hud-tag">{auto ? (hold ? "paused" : "auto scan") : "manual"}</span>
            <span className="hud-progress" aria-hidden="true">
              {auto ? <span key={`${at}-${hold}`} data-run={hold ? undefined : ""} style={{ animationDuration: `${CYCLE_MS}ms` }} /> : null}
            </span>
            {!auto ? (
              <button type="button" className="hud-btn" onClick={() => setAuto(true)}>Resume scan</button>
            ) : null}
          </div>

          <div className="scan-grid">
            <ul className="scan-labs" aria-label="Labs">
              {labs.map((l, i) => (
                <li key={l.lab}>
                  <button
                    type="button"
                    className="scan-lab"
                    data-on={i === at ? "" : undefined}
                    aria-pressed={i === at}
                    onClick={() => {
                      setAt(i);
                      setAuto(false);
                    }}
                  >
                    <LabLogo lab={l.lab} size="sm" />
                    <span className="scan-lab-name">{l.lab}</span>
                    <span className="scan-lab-n">{score(l.best.index)}</span>
                  </button>
                </li>
              ))}
            </ul>

            <div className="scan-gauge">
              <svg viewBox="0 0 200 200" className="gauge" aria-hidden="true">
                <g className="gauge-ticks">
                  {Array.from({ length: 60 }, (_, k) => (
                    <line key={k} x1="100" y1="6" x2="100" y2={k % 5 ? 12 : 17} transform={`rotate(${k * 6} 100 100)`} />
                  ))}
                </g>
                <circle className="gauge-track" cx="100" cy="100" r="74" pathLength={1} />
                <circle className="gauge-fill" cx="100" cy="100" r="74" pathLength={1} style={{ strokeDashoffset: 1 - ring }} />
                <circle className="gauge-lead" cx="100" cy="100" r="74" pathLength={1} style={{ strokeDasharray: `0.004 0.996`, strokeDashoffset: -(field.lead / SCALE) + 0.002 }} />
              </svg>
              <div className="gauge-read">
                <LabLogo lab={f.lab} size="lg" />
                <span className="gauge-num"><Count value={f.best.index} format={score} /></span>
                <span className="gauge-cap">best intelligence</span>
                <span className="gauge-model">{f.best.name}</span>
              </div>
            </div>

            <div className="scan-reads">
              {rows.map((r) => (
                <div key={r.label} className="read">
                  <span className="read-label">{r.label}</span>
                  <span className="read-num"><Count value={r.value} format={r.format} /></span>
                  <span className="read-bar"><span style={{ transform: `scaleX(${Math.min(1, r.share)})` }} /></span>
                  <span className="read-note">{r.note}</span>
                </div>
              ))}
              <div className="read">
                <span className="read-label">Newest</span>
                <span className="read-num read-date">{dayText(f.newest.released)}</span>
                <span className="read-note">{f.newest.name}</span>
              </div>
            </div>
          </div>

          <ol className="scan-models" key={f.lab} aria-label={`${f.lab} models`}>
            {f.models.map((m, i) => (
              <li key={m.id} style={{ "--n": i } as CSSProperties}>
                <button type="button" className="scan-model" onClick={() => onOpenModel(m)}>
                  <ModelLogo model={m} size="sm" />
                  <span className="scan-model-name">{m.name}</span>
                  <span className="scan-model-bar"><span style={{ "--w": m.index / SCALE } as CSSProperties} /></span>
                  <span className="scan-model-n">{score(m.index)}</span>
                </button>
              </li>
            ))}
          </ol>

          <div className="scan-foot">
            <p className="scan-say" aria-live={auto ? "off" : "polite"}>{sentence}</p>
            <button type="button" className="hud-btn" onClick={() => onOpenLab(f.lab)}>All {f.lab} models</button>
          </div>
        </div>
      </div>
    </section>
  );
}
