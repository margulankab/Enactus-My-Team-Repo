// src/domain/ is the one folder that knows what the app is about: Model Atlas compares current large language models and keeps a
// short AI news file. Everything outside it (src/app, App.tsx) knows no domain word; the screens read the domain through these types.

/** The six benchmarks Artificial Analysis reports for current models, as percentages. */
export type BenchId = "hle" | "term" | "fcode" | "phys" | "omni" | "auto";

export type Model = {
  /** A stable id from the name: "claude-opus-5-6". */
  id: string;
  name: string;
  lab: string;
  /** Release date as an ISO date (no time). */
  released: string;
  open: boolean;
  /** Artificial Analysis Intelligence Index. */
  index: number;
  /** List price in US dollars per million input and output tokens. */
  pin: number;
  pout: number;
  /** Median output tokens per second, at the tested setting. */
  speed: number;
  /** Seconds to the first answer token, thinking included, at the tested setting. */
  ttft: number;
  /** Context window in thousands of tokens. */
  context: number;
  /** The reasoning setting the figures were measured at: "Max", "Xhigh", "High" or "Default". */
  setting: string;
  bench: Record<BenchId, number | null>;
};

export type Topic = "Models" | "Open source" | "Policy" | "Business" | "Products" | "Safety";

export type Story = {
  id: string;
  /** ISO date of the story. */
  date: string;
  /** Shown instead of the date when the roundup only gives the week: "Week of 14 Dec". */
  when: string | null;
  topic: Topic;
  lab: string | null;
  title: string;
  summary: string;
  source: string;
  url: string;
  /** Further reports of the same story: [name, url]. */
  more: readonly (readonly [string, string])[];
  /** Ids of the models the story is about. */
  models: readonly string[];
  /** From a secondary roundup, not checked against a primary announcement. */
  reported: boolean;
};

export const BENCH: readonly { id: BenchId; name: string; short: string; about: string }[] = [
  { id: "hle", name: "Humanity's Last Exam (Diamond)", short: "HLE", about: "Expert questions across many fields" },
  { id: "term", name: "Terminal-Bench 4.1", short: "Terminal", about: "Agentic tasks in a command line" },
  { id: "fcode", name: "FrontierCode 2.0", short: "Code", about: "Hard programming problems" },
  { id: "phys", name: "FrontierPhysics", short: "Physics", about: "Research-level physics problems" },
  { id: "omni", name: "AA-Omniscience accuracy", short: "Knowledge", about: "Accuracy on factual questions" },
  { id: "auto", name: "AutomationBench", short: "Automation", about: "Multi-step workflow automation" },
];

export const TOPICS: readonly Topic[] = ["Models", "Open source", "Policy", "Business", "Products", "Safety"];

/** The nouns of the two lists in both numbers, for counts, FitList and ListInspector (app/plural.ts). */
export const MODEL_NOUN = { one: "model", other: "models" } as const;
export const STORY_NOUN = { one: "story", other: "stories" } as const;
export const LAB_NOUN = { one: "lab", other: "labs" } as const;

/** Price blended at three input tokens to one output token, the way Artificial Analysis blends it. */
export const blended = (m: Model): number => (3 * m.pin + m.pout) / 4;

/** Intelligence points per dollar of blended price per million tokens. */
export const valueOf = (m: Model): number => m.index / blended(m);

/** What a month of tokens costs: millions of tokens a month and the share of them that is input. */
export const monthly = (m: Model, millions: number, inputShare: number): number => millions * (inputShare * m.pin + (1 - inputShare) * m.pout);

export const labsOf = (models: readonly Model[]): string[] => [...new Set(models.map((m) => m.lab))].sort((a, b) => a.localeCompare(b));
