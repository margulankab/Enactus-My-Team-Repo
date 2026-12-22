// The screens of the app, in one table: the address, the header title, the component and the fixtures that apply to it. App.tsx
// reads this and nothing else about the screens, so adding a screen is one entry here, one place in domain/places.ts and one
// entry in proof.routes.json.
import type { ComponentType } from "react";
import type { FixtureId } from "@kit/fixtures";
import { COMPARE_FIXTURES, Compare } from "./Compare";
import { FINDER_FIXTURES, Finder } from "./Finder";
import { MODEL_FIXTURES, ModelRecord } from "./ModelRecord";
import { MODELS_FIXTURES, Models } from "./Models";
import { NEWS_FIXTURES, News } from "./News";
import { OVERVIEW_FIXTURES, Overview } from "./Overview";
import { SETTINGS_FIXTURES, Settings } from "./Settings";

export type Screen = { title: string; applies: readonly FixtureId[]; component: ComponentType<{ onKeys(): void }> };

export const SCREENS: Record<string, Screen> = {
  "/": { title: "Overview", applies: OVERVIEW_FIXTURES, component: Overview },
  "/models": { title: "Models", applies: MODELS_FIXTURES, component: Models },
  // A model as its own page (D-260): Enter on a row of Models opens it, Esc comes back. It belongs to Models in the nav.
  "/model": { title: "Model", applies: MODEL_FIXTURES, component: ModelRecord },
  "/compare": { title: "Compare", applies: COMPARE_FIXTURES, component: Compare },
  "/finder": { title: "Finder", applies: FINDER_FIXTURES, component: Finder },
  "/news": { title: "News", applies: NEWS_FIXTURES, component: News },
  "/settings": { title: "Settings", applies: SETTINGS_FIXTURES, component: Settings },
};
