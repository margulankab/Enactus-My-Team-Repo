// A thin bar in a series colour: a lab's colour or one of the chart tones. It grows from its start edge with scaleX (D-093), only
// transform animates: on a view's first visit with the list stagger (D-075), and on a change of value at control duration. Under
// reduced motion MotionRoot turns this into the short crossfade (D-081).
import { motion } from "motion/react";
import { listItem, transitions } from "@kit/motion";
import { labStyle } from "../domain/labColour";

export function Bar({ value, max, lab, tone, first = false, index = 0, label }: { value: number; max: number; lab?: string; tone?: 1 | 2 | 3 | 4 | 5; first?: boolean; index?: number; label: string }) {
  const share = max > 0 ? Math.max(0, Math.min(1, value / max)) : 0;
  const delay = listItem(index, first).transition.delay;
  return (
    <span className={lab ? "bar lab" : "bar"} data-tone={tone} style={lab ? labStyle(lab) : undefined} role="img" aria-label={label}>
      <motion.span className="bar-fill" style={{ originX: 0 }} initial={first ? { scaleX: 0 } : false} animate={{ scaleX: share }} transition={{ ...transitions.control, delay }} />
    </span>
  );
}
