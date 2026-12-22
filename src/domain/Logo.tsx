// A lab's or a model's logo at the size of an avatar. It identifies the maker the way an avatar identifies a person, so it sits bare
// (never on a tile, D-243). A logo drawn in one colour is painted in the current ink through a mask, so it reads in both themes.
import type { CSSProperties } from "react";
import { labLogo, modelLogo, type LogoRef } from "./logos";
import type { Model } from "./model";

function Mark({ logo, label, size }: { logo: LogoRef; label: string; size: "sm" | "md" | "lg" }) {
  if (!logo) return <span className="logo" data-size={size} aria-hidden="true" />;
  if (logo.mono) return <span className="logo logo-mono" data-size={size} role="img" aria-label={label} style={{ "--logo": `url("${logo.src}")` } as CSSProperties} />;
  return <img className="logo" data-size={size} src={logo.src} alt={label} />;
}

export const ModelLogo = ({ model, size = "md" }: { model: Pick<Model, "name" | "lab">; size?: "sm" | "md" | "lg" }) => <Mark logo={modelLogo(model.name, model.lab)} label={model.lab} size={size} />;
export const LabLogo = ({ lab, size = "md" }: { lab: string; size?: "sm" | "md" | "lg" }) => <Mark logo={labLogo(lab)} label={lab} size={size} />;
