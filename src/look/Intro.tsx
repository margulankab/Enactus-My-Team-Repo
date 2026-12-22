// The opening on a tab's first visit: thin grid lines draw across the night, two diagonals cross, the star turns in at the
// centre with the name below it, then the curtain lifts and the page's own entrance plays. Once per tab session, never under
// reduced motion. main.tsx decides before the first paint (data-intro on <html>) so the page's entrance waits for it.
import { useEffect, useState } from "react";
import { Star } from "./Star";

const LIFT_MS = 1750;
const GONE_MS = 2500;
const H = [12.5, 25, 37.5, 50, 62.5, 75, 87.5];
const V = [10, 20, 30, 40, 50, 60, 70, 80, 90];

export function Intro() {
  const [phase, setPhase] = useState<"on" | "lift" | "gone">(() => (document.documentElement.dataset.intro ? "on" : "gone"));
  useEffect(() => {
    if (phase === "gone") return;
    const a = window.setTimeout(() => setPhase("lift"), LIFT_MS);
    const b = window.setTimeout(() => {
      setPhase("gone");
      delete document.documentElement.dataset.intro;
    }, GONE_MS);
    return () => {
      window.clearTimeout(a);
      window.clearTimeout(b);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  if (phase === "gone") return null;
  return (
    <div className="intro" data-phase={phase} aria-hidden="true">
      <svg className="intro-grid" viewBox="0 0 100 100" preserveAspectRatio="none">
        {H.map((y, i) => (
          <line key={`h${y}`} x1="0" y1={y} x2="100" y2={y} pathLength={1} style={{ animationDelay: `${i * 60}ms` }} />
        ))}
        {V.map((x, i) => (
          <line key={`v${x}`} x1={x} y1="0" x2={x} y2="100" pathLength={1} style={{ animationDelay: `${120 + i * 50}ms` }} />
        ))}
        <line className="intro-diag" x1="0" y1="0" x2="100" y2="100" pathLength={1} />
        <line className="intro-diag" x1="100" y1="0" x2="0" y2="100" pathLength={1} />
        <circle className="intro-ring" cx="50" cy="50" r="18" pathLength={1} />
      </svg>
      <div className="intro-mark">
        <Star />
        <span className="intro-name">model atlas</span>
      </div>
    </div>
  );
}

/** True when this tab should play the intro: first visit in the session and motion allowed. Marks the session as seen. */
export function wantsIntro(): boolean {
  try {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
    if (localStorage.getItem("struq-motion") === "reduced") return false;
    if (sessionStorage.getItem("atlas-intro")) return false;
    sessionStorage.setItem("atlas-intro", "1");
    return true;
  } catch {
    return false;
  }
}
