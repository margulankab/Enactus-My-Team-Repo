// The top models on a turning ring in 3D. The ring drifts on its own, turns with the page's scroll and follows a drag (with a
// little inertia after release); the card in front comes forward and the glow behind the ring takes its lab's colour. Arrow keys
// and focus bring a card to the front, and a click opens the model. Every frame writes styles directly, so turning never
// re-renders React; only the front card's index is state. Under reduced motion the ring holds still and only turns to a focused
// card.
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { ModelLogo } from "../domain/Logo";
import { labHue } from "../domain/labColour";
import { blended, type Model } from "../domain/model";
import { score, usd } from "../app/fmt";

const AUTO_DEG_PER_S = 7;
const SCROLL_DEG_PER_PX = 0.12;
const DRAG_DEG_PER_PX = 0.28;

const norm = (deg: number) => ((((deg + 180) % 360) + 360) % 360) - 180;

export function ModelOrbit({ models, onOpen }: { models: readonly Model[]; onOpen(m: Model): void }) {
  const n = models.length;
  const step = 360 / n;
  const ring = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLButtonElement | null)[]>([]);
  const angle = useRef(0);
  const velocity = useRef(0);
  const target = useRef<number | null>(null);
  const pausedUntil = useRef(0);
  const drag = useRef<{ x: number; moved: boolean } | null>(null);
  const hovered = useRef(false);
  const [front, setFront] = useState(0);
  const frontRef = useRef(0);

  const reduced = useCallback(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.motion === "reduced",
    [],
  );

  // The frame loop: auto drift, inertia, easing to a target, then place every card.
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const still = reduced();
      if (target.current !== null && !drag.current) {
        const diff = norm(target.current - angle.current);
        angle.current += diff * Math.min(1, dt * 7);
        if (Math.abs(diff) < 0.05) target.current = null;
      } else if (!drag.current) {
        angle.current += velocity.current * dt;
        velocity.current *= Math.pow(0.04, dt);
        if (!still && !hovered.current && now > pausedUntil.current) angle.current -= AUTO_DEG_PER_S * dt;
      }
      if (ring.current) ring.current.style.transform = `translateZ(calc(var(--orbit-r) * -1)) rotateY(${angle.current}deg)`;
      let best = 0;
      let bestCos = -2;
      cards.current.forEach((el, i) => {
        if (!el) return;
        const rel = norm(i * step + angle.current);
        const c = Math.cos((rel * Math.PI) / 180);
        el.style.opacity = String(0.18 + 0.82 * ((c + 1) / 2) ** 1.6);
        el.style.setProperty("--lift", String(Math.max(0, c) ** 6));
        if (c > bestCos) {
          bestCos = c;
          best = i;
        }
      });
      if (best !== frontRef.current) {
        frontRef.current = best;
        setFront(best);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [step, reduced]);

  // The page's scroll turns the ring.
  useEffect(() => {
    const body = document.querySelector<HTMLElement>(".body");
    if (!body) return;
    let lastTop = body.scrollTop;
    const onScroll = () => {
      const dy = body.scrollTop - lastTop;
      lastTop = body.scrollTop;
      if (reduced() || drag.current || target.current !== null) return;
      angle.current -= dy * SCROLL_DEG_PER_PX;
    };
    body.addEventListener("scroll", onScroll, { passive: true });
    return () => body.removeEventListener("scroll", onScroll);
  }, [reduced]);

  const bringToFront = (i: number) => {
    target.current = -i * step + Math.round((angle.current + i * step) / 360) * 360;
    velocity.current = 0;
    pausedUntil.current = performance.now() + 5000;
  };

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    drag.current = { x: e.clientX, moved: false };
    velocity.current = 0;
    target.current = null;
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    if (!d.moved && Math.abs(dx) > 5) {
      d.moved = true;
      stage.current?.setPointerCapture(e.pointerId);
    }
    if (!d.moved) return;
    d.x = e.clientX;
    angle.current += dx * DRAG_DEG_PER_PX;
    velocity.current = (dx * DRAG_DEG_PER_PX) / 0.016;
  };
  const onPointerUp = () => {
    const d = drag.current;
    drag.current = null;
    if (d?.moved) pausedUntil.current = performance.now() + 2500;
    else velocity.current = 0;
    // A drag that moved swallows the click that follows it.
    if (d?.moved) {
      const swallow = (ev: Event) => {
        ev.stopPropagation();
        ev.preventDefault();
      };
      window.addEventListener("click", swallow, { capture: true, once: true });
      window.setTimeout(() => window.removeEventListener("click", swallow, { capture: true }), 0);
    }
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    e.stopPropagation();
    const next = (frontRef.current + (e.key === "ArrowRight" ? 1 : n - 1)) % n;
    bringToFront(next);
    cards.current[next]?.focus({ preventScroll: true });
  };

  const lead = models[front];

  return (
    <section className="orbit" aria-label="Top models" style={{ "--orbit-h": labHue(lead?.lab ?? "") } as CSSProperties}>
      <div className="orbit-head">
        <h2 className="orbit-title">
          <span>top</span> <span>{n}</span>
        </h2>
        <p className="orbit-hint">Drag, scroll or use the arrow keys to turn. Click a card to open it.</p>
      </div>
      <div
        ref={stage}
        className="orbit-stage"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onPointerEnter={() => (hovered.current = true)}
        onPointerLeave={() => (hovered.current = false)}
        onKeyDown={onKeyDown}
      >
        <div className="orbit-glow" aria-hidden="true" />
        <div className="orbit-floor" aria-hidden="true" />
        <div className="orbit-ring" ref={ring}>
          {models.map((m, i) => (
            <button
              key={m.id}
              type="button"
              ref={(el) => {
                cards.current[i] = el;
              }}
              className="orbit-card lab"
              style={{ "--lab-h": labHue(m.lab), transform: `rotateY(${i * step}deg) translateZ(var(--orbit-r))` } as CSSProperties}
              aria-label={`${i + 1}. ${m.name}, ${m.lab}, intelligence ${score(m.index)}, ${usd(blended(m))} per million tokens`}
              aria-current={i === front ? "true" : undefined}
              onFocus={() => {
                // A press that may become a drag focuses the card too; only keyboard focus turns the ring to it.
                if (!drag.current) bringToFront(i);
              }}
              onClick={() => onOpen(m)}
            >
              <span className="oc-inner">
                <span className="oc-top">
                  <span className="oc-rank">{String(i + 1).padStart(2, "0")}</span>
                  <ModelLogo model={m} size="lg" />
                </span>
                <span className="oc-name">{m.name}</span>
                <span className="oc-lab">{m.lab}</span>
                <span className="oc-score">{score(m.index)}</span>
                <span className="oc-bar"><span style={{ transform: `scaleX(${m.index / 70})` }} /></span>
                <span className="oc-foot">
                  <span>{usd(blended(m))} / M</span>
                  <span>{m.open ? "Open weights" : "Proprietary"}</span>
                </span>
              </span>
            </button>
          ))}
        </div>
      </div>
      <p className="orbit-now" aria-live="polite">
        {lead ? (
          <>
            <strong>{lead.name}</strong> {lead.lab}, intelligence {score(lead.index)}
          </>
        ) : null}
      </p>
    </section>
  );
}
