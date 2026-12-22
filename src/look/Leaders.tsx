// "who leads": the top five models in the site's own language. On the left, giant layered words on a plate with the chosen
// model's logo and score; on the right, five cards with the lab's logo, the chosen one outlined in the accent. Pointer or keyboard focus
// chooses a card, a click opens it. When the section scrolls into view the letters rise, the cards slide in one by one and the
// bars grow; the chosen card's logo tilts. Flat, like the rest of the page.
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { LabLogo, ModelLogo } from "../domain/Logo";
import { labHue } from "../domain/labColour";
import { blended, type Model } from "../domain/model";
import { score, usd } from "../app/fmt";
import { Words } from "./Hero";

export function Leaders({ models, onOpen }: { models: readonly Model[]; onOpen(m: Model): void }) {
  const ref = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);
  const [chosen, setChosen] = useState(0);
  const top = models[0]?.index || 1;

  useEffect(() => {
    const el = ref.current;
    const root = document.querySelector<HTMLElement>(".body");
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { root, threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const pick = models[chosen] ?? models[0];
  if (!pick) return null;

  return (
    <section ref={ref} className="ld" data-in={inView ? "" : undefined} aria-label="Who leads">
      <div className="ld-left">
        <Words lines={["who", "leads"]} className="hero-words ld-words" />
        <div className="ld-plate lab" style={{ "--lab-h": labHue(pick.lab) } as CSSProperties}>
          <span className="ld-plate-logo" key={`l${pick.id}`}><LabLogo lab={pick.lab} size="lg" /></span>
          <span className="ld-plate-rank">no. {chosen + 1}</span>
          <span className="ld-plate-score" key={pick.id}>{score(pick.index)}</span>
          <span className="ld-plate-name">
            <ModelLogo model={pick} size="sm" />
            {pick.name}
          </span>
          <span className="ld-plate-meta">
            {pick.lab}, {usd(blended(pick))} per million tokens, {pick.open ? "open weights" : "proprietary"}
          </span>
        </div>
      </div>
      <ol className="ld-list">
        {models.map((m, i) => (
          <li key={m.id} style={{ "--n": i } as CSSProperties}>
            <button
              type="button"
              className="ld-card lab"
              style={{ "--lab-h": labHue(m.lab) } as CSSProperties}
              data-chosen={i === chosen ? "" : undefined}
              onPointerEnter={() => setChosen(i)}
              onFocus={() => setChosen(i)}
              onClick={() => onOpen(m)}
              aria-label={`${i + 1}. ${m.name}, ${m.lab}, intelligence ${score(m.index)}. Open`}
            >
              <span className="ld-logo"><ModelLogo model={m} size="lg" /></span>
              <span className="ld-body">
                <span className="ld-row">
                  <span className="ld-name">{m.name}</span>
                  <span className="ld-score">{score(m.index)}</span>
                </span>
                <span className="ld-sub">{m.lab}, {usd(blended(m))} per M</span>
                <span className="ld-bar"><span style={{ "--w": m.index / top } as CSSProperties} /></span>
              </span>
            </button>
          </li>
        ))}
      </ol>
    </section>
  );
}
