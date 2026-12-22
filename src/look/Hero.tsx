// A screen's opening: giant lowercase words whose letters rise in one after another, some solid and some see-through so they
// layer, a spinning star, and a short aside with what the screen is for and where to go next.
import type { ReactNode } from "react";
import { Star } from "./Star";

/** Tone per letter: solid, faded, fainter or bright, in a fixed rhythm so the same word always looks the same. */
const RHYTHM = [0, 1, 0, 3, 2, 0, 1, 3, 0, 2] as const;

/** Giant lowercase words, one span per letter so each can rise in on its own and take its tone. */
export function Words({ lines, className = "hero-words" }: { lines: readonly string[]; className?: string }) {
  let i = 0;
  return (
    <h2 className={className} aria-label={lines.join(" ")}>
      {lines.map((line, n) => (
        <span key={n} className="hero-line" aria-hidden="true">
          {[...line].map((ch, k) => {
            const index = i++;
            return ch === " " ? (
              <span key={k} className="hero-ch" data-sp="" style={{ ["--i" as string]: index }} />
            ) : (
              <span key={k} className="hero-ch" data-tone={RHYTHM[index % RHYTHM.length]} style={{ ["--i" as string]: index }}>
                {ch}
              </span>
            );
          })}
        </span>
      ))}
    </h2>
  );
}

export function Hero({ lines, label, aside, size = "l" }: { lines: readonly string[]; label: string; aside?: ReactNode; size?: "l" | "m" }) {
  return (
    <section className="hero" data-size={size} aria-label={label}>
      <Words lines={lines} />
      {aside ? <div className="hero-aside">{aside}</div> : null}
      <div className="hero-stars" aria-hidden="true"><Star /></div>
      <div className="hero-star-low" aria-hidden="true"><Star /></div>
    </section>
  );
}
