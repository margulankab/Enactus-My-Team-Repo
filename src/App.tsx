// The app: one shell (D-100), one registry (D-013), one palette (D-128) and one key table (D-130), in English. Model Atlas is a
// public site, so there is no sign-in: the workspace is the app. This file knows no domain word: the places, the palette items and
// the screens come from src/domain and src/screens.
import { useEffect, useMemo, useState } from "react";
import {
  AppShell, ConfirmHeavyHost, CommandPalette, HelpSheet, IconButton, LocaleProvider, RegistryProvider, Toaster, TooltipProvider, placeItem, runUndo, useKeys,
  type NavMode, type PaletteItem,
} from "@kit/components";
import { FixtureSwitcher, useFixture, type FixtureId } from "@kit/fixtures";
import { MotionRoot } from "@kit/motion";
import { hrefKeepingState, useRoute } from "./app/router";
import { searchFocus } from "./app/session";
import { domainPaletteItems, useDataset, usePlaces } from "./domain";
import { registry } from "./domain/registry";
import { SCREENS } from "./screens";
import { Backdrop } from "./look/Backdrop";
import { Intro } from "./look/Intro";
import { useReveal } from "./look/reveal";

const BRAND = "Model Atlas";

function Tools({ applies }: { applies: readonly FixtureId[] }) {
  return import.meta.env.DEV ? <FixtureSwitcher locale="en" applies={applies} /> : null;
}

function Workspace({ path, go }: { path: string; go(to: string): void }) {
  const [mode, setMode] = useState<NavMode>("open");
  const [palette, setPalette] = useState(false);
  const [help, setHelp] = useState(false);
  const places = usePlaces();

  const key = SCREENS[path] ? path : "/";
  const screen = SCREENS[key];

  useEffect(() => {
    document.title = key === "/" ? BRAND : `${screen.title} · ${BRAND}`;
  }, [key, screen.title]);

  useKeys({
    palette: () => setPalette(true),
    help: () => setHelp(true),
    undo: () => {
      runUndo();
    },
    search: () => {
      if (searchFocus.current) searchFocus.current();
      else setPalette(true);
    },
  });

  const items: PaletteItem[] = useMemo(
    () => [
      ...places.map((p) => placeItem(p, "Places", go)),
      ...domainPaletteItems(key, go),
      { id: "act-keys", label: "Show shortcuts", icon: "shortcuts", group: "Actions", keys: "?", run: () => setHelp(true) },
    ],
    [places, go, key],
  );

  const Screen = screen.component;
  useReveal(key);

  return (
    <>
      <Backdrop />
      <AppShell
        places={places}
        path={key}
        onNavigate={go}
        hrefFor={hrefKeepingState}
        brand={BRAND}
        title={screen.title}
        routeKey={key}
        onMode={setMode}
        global={
          <>
            <IconButton glyph="search" label="Search models and stories" keys="mod+k" size="xl" onClick={() => setPalette(true)} />
            <Tools applies={screen.applies} />
          </>
        }
      >
        <Screen onKeys={() => setHelp(true)} />
      </AppShell>
      <CommandPalette open={palette} onOpenChange={setPalette} items={items} />
      <HelpSheet open={help} onOpenChange={setHelp} />
      <ConfirmHeavyHost />
      <Intro />
      <Toaster aboveTabBar={mode === "tabbar"} />
    </>
  );
}

export function App() {
  const [path, go] = useRoute();
  const [fixture] = useFixture();
  useDataset(fixture);
  return (
    <LocaleProvider locale="en">
      <MotionRoot>
        <RegistryProvider registry={registry}>
          <TooltipProvider>
            <Workspace path={path} go={go} />
          </TooltipProvider>
        </RegistryProvider>
      </MotionRoot>
    </LocaleProvider>
  );
}
