// "Settings": two sections. Appearance holds the theme and the density; Data exports the models as a file and names the sources with
// their retrieval date. Choices save at once and say nothing unless they fail (D-239).
import { useState } from "react";
import { Button, Select, SettingsLayout, SettingsRow, SettingsSection, useAppearance, type Density, type Theme } from "@kit/components";
import { fileName, useDownload } from "@kit/download";
import type { FixtureId } from "@kit/fixtures";
import { DATA_AS_OF } from "../domain/data";
import { modelsCsv } from "../domain/exports";
import { glyphOf, wordOf } from "../domain/registry";
import { allModels } from "../domain/store";
import { ASOF, longDay } from "../app/fmt";

export const SETTINGS_FIXTURES: readonly FixtureId[] = ["normal"];

export function Settings() {
  const a = useAppearance();
  const [section, setSection] = useState("appearance");
  const download = useDownload();
  const sections = [
    { id: "appearance", label: wordOf("settings-appearance"), glyph: glyphOf("settings-appearance") },
    { id: "data", label: wordOf("settings-data"), glyph: glyphOf("settings-data") },
  ];
  return (
    <div className="set-panel">
      <SettingsLayout label="Settings sections" sections={sections} value={section} onChange={setSection}>
        {/* Each section mounts its own rows (key), so switching sections replaces them instead of resizing the previous ones (D-099). */}
        {section === "appearance" ? (
          <SettingsSection key="appearance" card label={wordOf("card-look")} glyph={glyphOf("card-look")}>
            <SettingsRow label="Theme" description="Follow the system, or choose" control={<Select<Theme> label="Theme" value={a.theme} onChange={a.setTheme} options={[{ id: "system", label: "System" }, { id: "light", label: "Light" }, { id: "dark", label: "Dark" }]} />} />
            {a.densityChoosable ? (
              <SettingsRow label="Density" description="How much fits on a screen" control={<Select<Density> label="Density" value={a.density} onChange={a.setDensity} options={[{ id: "compact", label: "Compact" }, { id: "comfortable", label: "Comfortable" }]} />} />
            ) : null}
          </SettingsSection>
        ) : (
          <div key="data" className="set-cards">
            <SettingsSection card label={wordOf("card-export")} glyph={glyphOf("card-export")}>
              <SettingsRow
                label="All models as CSV"
                description="Every figure, one row per model"
                control={
                  <Button glyph="download" pending={download.pending} onClick={() => void download.run({ name: fileName({ kind: "model-atlas", date: ASOF, ext: "csv", timeZone: "UTC" }), make: () => new Blob([modelsCsv(allModels())], { type: "text/csv" }) })}>
                    Export CSV
                  </Button>
                }
              />
            </SettingsSection>
            <SettingsSection card label={wordOf("card-sources")} glyph={glyphOf("card-sources")}>
              <SettingsRow label="Artificial Analysis" description="Intelligence index, benchmarks, speed and latency" value={longDay(DATA_AS_OF)} />
              <SettingsRow label="models.dev" description="Release dates, context windows and list prices" value={longDay(DATA_AS_OF)} />
              <SettingsRow label="LobeHub Icons" description="Lab and model logos, MIT licence; trademarks of their owners" />
              <SettingsRow label="Tested setting" description="Each model at its highest-scoring reasoning setting" />
            </SettingsSection>
          </div>
        )}
      </SettingsLayout>
    </div>
  );
}
