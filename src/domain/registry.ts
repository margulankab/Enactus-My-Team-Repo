// The app's meaning registry (D-013, D-211): every status, topic, figure, section and place has one glyph, one tone, one word and one
// slot, and every screen reads them from here. No glyph stands for two things: a figure that is another view of a meaning is an alias.
// A broken registry throws at startup in development.

import { isDev } from "@kit/env";
import { createRegistry, defineMeanings, kitMeanings } from "@kit/meanings";

export const meanings = defineMeanings({
  ...kitMeanings,
  // Weights: open weights stand out; proprietary is what most rows are, so it stays quiet (culture.md, "A busy state is quiet").
  "open-weights": { kind: "status", glyph: "unlock", tone: "neutral", word: { nl: "Open gewichten", en: "Open weights" }, sr: { nl: "De gewichten zijn openbaar", en: "The weights are public" }, slot: "lead" },
  proprietary: { kind: "status", glyph: "shield", tone: "neutral", word: { nl: "Gesloten", en: "Proprietary" }, sr: { nl: "De gewichten zijn niet openbaar", en: "The weights are not public" }, slot: "lead", quiet: true },

  // News topics. "Open source" is the open weights look under its own word.
  "topic-all": { kind: "entity", glyph: "list", tone: "neutral", word: { nl: "Alles", en: "All stories" }, sr: { nl: "Alle verhalen", en: "All stories" }, slot: "lead" },
  "topic-models": { kind: "entity", glyph: "layers", tone: "neutral", word: { nl: "Lanceringen", en: "Launches" }, sr: { nl: "Nieuwe modellen", en: "Model launches" }, slot: "lead" },
  "topic-open": { aliasOf: "open-weights", word: { nl: "Open bron", en: "Open source" }, sr: { nl: "Modellen met open gewichten", en: "Open-weights releases" } },
  "topic-policy": { kind: "entity", glyph: "report", tone: "neutral", word: { nl: "Beleid", en: "Policy" }, sr: { nl: "Wetten en toezicht", en: "Law and regulation" }, slot: "lead" },
  "topic-business": { kind: "entity", glyph: "trend", tone: "neutral", word: { nl: "Zakelijk", en: "Business" }, sr: { nl: "Investeringen en bedrijven", en: "Funding and companies" }, slot: "lead" },
  "topic-products": { kind: "entity", glyph: "package", tone: "neutral", word: { nl: "Producten", en: "Products" }, sr: { nl: "Producten en koppelingen", en: "Products and integrations" }, slot: "lead" },
  "topic-safety": { kind: "entity", glyph: "shield-alert", tone: "neutral", word: { nl: "Veiligheid", en: "Safety" }, sr: { nl: "Veiligheid van AI", en: "AI safety" }, slot: "lead" },

  // Figures: every figure label and panel title reads its glyph and word here.
  "metric-index": { kind: "entity", glyph: "analytics", tone: "neutral", word: { nl: "Intelligentie", en: "Intelligence" }, sr: { nl: "Artificial Analysis Intelligence Index", en: "Artificial Analysis Intelligence Index" }, slot: "lead" },
  "metric-code": { kind: "entity", glyph: "code", tone: "neutral", word: { nl: "Code", en: "Coding" }, sr: { nl: "FrontierCode 2.0", en: "FrontierCode 2.0" }, slot: "lead" },
  "metric-agents": { kind: "entity", glyph: "terminal", tone: "neutral", word: { nl: "Agenten", en: "Agents" }, sr: { nl: "Terminal-Bench 4.1", en: "Terminal-Bench 4.1" }, slot: "lead" },
  "metric-hle": { kind: "entity", glyph: "learn", tone: "neutral", word: { nl: "Examen", en: "Exam" }, sr: { nl: "Humanity's Last Exam", en: "Humanity's Last Exam" }, slot: "lead" },
  "metric-phys": { kind: "entity", glyph: "practice", tone: "neutral", word: { nl: "Natuurkunde", en: "Physics" }, sr: { nl: "FrontierPhysics", en: "FrontierPhysics" }, slot: "lead" },
  "metric-omni": { kind: "entity", glyph: "checks", tone: "neutral", word: { nl: "Kennis", en: "Knowledge" }, sr: { nl: "AA-Omniscience", en: "AA-Omniscience" }, slot: "lead" },
  "metric-auto": { kind: "entity", glyph: "integration", tone: "neutral", word: { nl: "Automatisering", en: "Automation" }, sr: { nl: "AutomationBench", en: "AutomationBench" }, slot: "lead" },
  "metric-price": { kind: "entity", glyph: "dollar", tone: "neutral", word: { nl: "Prijs", en: "Price" }, sr: { nl: "Gemengde prijs per miljoen tokens", en: "Blended price per million tokens" }, slot: "lead" },
  "metric-speed": { kind: "entity", glyph: "activity", tone: "neutral", word: { nl: "Snelheid", en: "Speed" }, sr: { nl: "Uitvoertokens per seconde", en: "Output tokens per second" }, slot: "lead" },
  "metric-latency": { kind: "entity", glyph: "arrow-to-end", tone: "neutral", word: { nl: "Wachttijd", en: "Latency" }, sr: { nl: "Seconden tot het eerste antwoordtoken", en: "Seconds to the first answer token" }, slot: "lead" },
  "metric-context": { kind: "entity", glyph: "documents", tone: "neutral", word: { nl: "Context", en: "Context" }, sr: { nl: "Contextvenster", en: "Context window" }, slot: "lead" },
  "metric-value": { kind: "entity", glyph: "goal", tone: "neutral", word: { nl: "Waarde", en: "Value" }, sr: { nl: "Intelligentie per dollar", en: "Intelligence per dollar" }, slot: "lead" },
  "metric-released": { kind: "entity", glyph: "calendar", tone: "neutral", word: { nl: "Uitgebracht", en: "Released" }, sr: { nl: "Datum van uitgave", en: "Release date" }, slot: "lead" },
  "metric-labs": { kind: "entity", glyph: "company", tone: "neutral", word: { nl: "Labs", en: "Labs" }, sr: { nl: "De labs achter de modellen", en: "The labs behind the models" }, slot: "lead" },
  "metric-gap": { aliasOf: "open-weights", word: { nl: "Achterstand", en: "Open gap" }, sr: { nl: "Achterstand van open modellen", en: "How far open models trail" } },
  "metric-count": { aliasOf: "place-models", word: { nl: "Gevolgd", en: "Tracked" }, sr: { nl: "Gevolgde modellen", en: "Models tracked" } },

  // Sections: panel titles and inspector headings.
  "section-chart": { kind: "entity", glyph: "view-grid", tone: "neutral", word: { nl: "Waardekaart", en: "Value map" }, sr: { nl: "Intelligentie tegen prijs", en: "Intelligence against price" }, slot: "lead" },
  "section-benchmarks": { kind: "entity", glyph: "pie-chart", tone: "neutral", word: { nl: "Benchmarks", en: "Benchmarks" }, sr: { nl: "Benchmarkscores", en: "Benchmark scores" }, slot: "lead" },
  "section-properties": { kind: "entity", glyph: "view-details", tone: "neutral", word: { nl: "Eigenschappen", en: "Details" }, sr: { nl: "De eigenschappen van dit model", en: "The details of this model" }, slot: "lead" },
  "section-sources": { kind: "entity", glyph: "link", tone: "neutral", word: { nl: "Bronnen", en: "Sources" }, sr: { nl: "Waar de cijfers vandaan komen", en: "Where the figures come from" }, slot: "lead" },
  "section-cost": { kind: "entity", glyph: "calculator", tone: "neutral", word: { nl: "Maandkosten", en: "Monthly cost" }, sr: { nl: "Wat een maand tokens kost", en: "What a month of tokens costs" }, slot: "lead" },
  "section-weights": { kind: "entity", glyph: "adjust", tone: "neutral", word: { nl: "Wat telt", en: "What matters" }, sr: { nl: "Hoe zwaar elk punt weegt", en: "How much each point weighs" }, slot: "lead" },
  "section-limits": { kind: "entity", glyph: "filter", tone: "neutral", word: { nl: "Grenzen", en: "Limits" }, sr: { nl: "Wat een model moet halen", en: "What a model must meet" }, slot: "lead" },
  "section-top": { aliasOf: "metric-index", word: { nl: "Slimste modellen", en: "Smartest models" }, sr: { nl: "De hoogste intelligentie", en: "The highest intelligence" } },
  "section-value": { aliasOf: "metric-value", word: { nl: "Beste waarde", en: "Best value" }, sr: { nl: "De meeste intelligentie per dollar", en: "The most intelligence per dollar" } },
  "section-fast": { aliasOf: "metric-speed", word: { nl: "Snelste", en: "Fastest" }, sr: { nl: "De snelste uitvoer", en: "The fastest output" } },
  "section-releases": { aliasOf: "metric-released", word: { nl: "Nieuw uit", en: "New releases" }, sr: { nl: "De nieuwste modellen", en: "The newest models" } },
  "section-latest": { aliasOf: "place-news", word: { nl: "Laatste nieuws", en: "Latest news" }, sr: { nl: "Het laatste nieuws", en: "The latest news" } },
  "section-lab": { aliasOf: "metric-labs", word: { nl: "Meer van", en: "More from" }, sr: { nl: "Andere modellen van dit lab", en: "Other models from this lab" } },
  "section-in-news": { aliasOf: "place-news", word: { nl: "In het nieuws", en: "In the news" }, sr: { nl: "Nieuws over dit model", en: "News about this model" } },
  "section-matches": { aliasOf: "place-finder", word: { nl: "Beste keuzes", en: "Best matches" }, sr: { nl: "De modellen die het best passen", en: "The models that fit best" } },
  "section-compared": { aliasOf: "place-compare", word: { nl: "Naast elkaar", en: "Side by side" }, sr: { nl: "De gekozen modellen naast elkaar", en: "The chosen models side by side" } },

  // Settings.
  "settings-appearance": { kind: "entity", glyph: "palette", tone: "neutral", word: { nl: "Weergave", en: "Appearance" }, sr: { nl: "Thema en dichtheid", en: "Theme and density" }, slot: "lead" },
  "settings-data": { kind: "entity", glyph: "database", tone: "neutral", word: { nl: "Gegevens", en: "Data" }, sr: { nl: "De gegevens en hun bronnen", en: "The data and its sources" }, slot: "lead" },
  "card-look": { aliasOf: "settings-appearance", word: { nl: "Uiterlijk", en: "Look" }, sr: { nl: "Thema en dichtheid", en: "Theme and density" } },
  "card-export": { kind: "entity", glyph: "download", tone: "neutral", word: { nl: "Exporteren", en: "Export" }, sr: { nl: "De modellen als bestand", en: "The models as a file" }, slot: "lead" },
  "card-sources": { aliasOf: "section-sources", word: { nl: "Herkomst", en: "Data sources" }, sr: { nl: "Waar de cijfers vandaan komen", en: "Where the figures come from" } },

  // Places: the nav, the tab bar and the palette are all derived from these.
  "place-overview": { kind: "place", glyph: "dashboard", tone: "neutral", word: { nl: "Overzicht", en: "Overview" }, sr: { nl: "Ga naar het overzicht", en: "Go to the overview" }, slot: "nav" },
  "place-models": { kind: "place", glyph: "table", tone: "neutral", word: { nl: "Modellen", en: "Models" }, sr: { nl: "Ga naar de modellen", en: "Go to the models" }, slot: "nav" },
  "place-compare": { kind: "place", glyph: "columns", tone: "neutral", word: { nl: "Vergelijken", en: "Compare" }, sr: { nl: "Ga naar vergelijken", en: "Go to compare" }, slot: "nav" },
  "place-finder": { kind: "place", glyph: "compass", tone: "neutral", word: { nl: "Kiezen", en: "Finder" }, sr: { nl: "Ga naar de keuzehulp", en: "Go to the finder" }, slot: "nav" },
  "place-news": { kind: "place", glyph: "article", tone: "neutral", word: { nl: "Nieuws", en: "News" }, sr: { nl: "Ga naar het nieuws", en: "Go to the news" }, slot: "nav" },
  "place-settings": { kind: "place", glyph: "settings", tone: "neutral", word: { nl: "Instellingen", en: "Settings" }, sr: { nl: "Ga naar de instellingen", en: "Go to settings" }, slot: "nav" },
});

export const registry = createRegistry(meanings);

if (isDev) {
  const problems = registry.validate();
  if (problems.length) throw new Error(`Registry: ${problems.join("; ")}`);
}

export type MeaningId = keyof typeof meanings;
/** The glyph a meaning declares. */
export const glyphOf = (id: MeaningId) => meanings[id].glyph;
/** The English word of a meaning: the app is in English. */
export const wordOf = (id: MeaningId): string => meanings[id].word.en;

import type { Topic } from "./model";
/** The meaning of a news topic. */
export const TOPIC_MEANING: Record<Topic, MeaningId> = {
  Models: "topic-models",
  "Open source": "topic-open",
  Policy: "topic-policy",
  Business: "topic-business",
  Products: "topic-products",
  Safety: "topic-safety",
};
