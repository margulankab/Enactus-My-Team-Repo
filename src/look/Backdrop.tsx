// The page behind the app, and the light on the glass: two drifting glows, a magenta ember, a huge slow star, fine grain and a soft light that follows the
// pointer. Fixed, behind everything, never takes a click.
import { useEffect, useRef } from "react";
import { Star } from "./Star";

export function Backdrop() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let frame = 0;
    const move = (e: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        ref.current?.style.setProperty("--mx", `${e.clientX}px`);
        ref.current?.style.setProperty("--my", `${e.clientY}px`);
        // The liquid-glass highlight: the pane under the pointer learns where the pointer is on it.
        const pane = (e.target as Element | null)?.closest?.<HTMLElement>('.glass, .panel[data-frame="module"], .ld-plate, .ld-card, .sidebar .nav');
        if (pane) {
          const r = pane.getBoundingClientRect();
          pane.style.setProperty("--gx", `${e.clientX - r.left}px`);
          pane.style.setProperty("--gy", `${e.clientY - r.top}px`);
        }
      });
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      window.removeEventListener("pointermove", move);
      cancelAnimationFrame(frame);
    };
  }, []);
  return (
    <div className="bd" ref={ref} aria-hidden="true">
      <div className="bd-grid" />
      <div className="bd-glow bd-glow-a" />
      <div className="bd-glow bd-glow-b" />
      <div className="bd-glow bd-glow-c" />
      <Star className="bd-star" />
      <div className="bd-spot" />
      <div className="bd-grain" />
    </div>
  );
}
