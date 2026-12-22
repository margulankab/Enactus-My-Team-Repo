// Cards rise in as they scroll into view. Every module card on the page is marked once; an observer on the scrolling body lets it
// in, with a short stagger for cards that arrive together. Cards already in view on a new screen rise in at once.
import { useEffect } from "react";

const SELECTOR = ".page .panel[data-frame=\"module\"], .page .cmp-table, .page .hero ~ * > .panel";

export function useReveal(routeKey: string) {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".body");
    if (!root) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.motion === "reduced";
    const io = new IntersectionObserver(
      (entries) => {
        let n = 0;
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const el = e.target as HTMLElement;
          el.style.setProperty("--rv-delay", `${Math.min(n++, 6) * 90}ms`);
          el.dataset.rv = "in";
          io.unobserve(el);
        }
      },
      { root, threshold: 0.08 },
    );
    const mark = () => {
      root.querySelectorAll<HTMLElement>(SELECTOR).forEach((el) => {
        if (reduced || el.dataset.rv === "in") return;
        el.dataset.rv = "out";
        io.observe(el);
      });
    };
    mark();
    const mo = new MutationObserver(mark);
    mo.observe(root, { childList: true, subtree: true });
    return () => {
      mo.disconnect();
      io.disconnect();
    };
  }, [routeKey]);
}
