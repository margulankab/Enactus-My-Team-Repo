// Each lab's colour: one hue per lab, painted at the theme's identity lightness (styles.css, `.lab`). Like an avatar's identity colour
// (D-031) it says whose a mark is, never a status and never the accent; the logo and the name always say it too, so colour is
// never alone. The hues sit apart around the wheel so neighbouring labs read apart.
import type { CSSProperties } from "react";

const HUE: Record<string, number> = {
  Anthropic: 42,
  OpenAI: 168,
  Google: 252,
  xAI: 300,
  Meta: 228,
  Alibaba: 18,
  DeepSeek: 272,
  "Moonshot AI": 196,
  Mistral: 70,
  "Z.ai": 322,
  MiniMax: 350,
};

/** A stable hue for a lab that is not in the list: from its name. */
const hashHue = (s: string): number => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 7);

export const labHue = (lab: string): number => HUE[lab] ?? hashHue(lab);

/** The style that gives an element with the `lab` class its lab's colour in `--lab`. */
export const labStyle = (lab: string): CSSProperties => ({ "--lab-h": labHue(lab) } as CSSProperties);
