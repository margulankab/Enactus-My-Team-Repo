// The one action list of the model screens (D-255): the row menu, the right-click menu, the bulk bar, the palette and the "?" sheet
// all read it, so a key shown anywhere works. Openen (Enter) is built in. Each change returns its undo.
import type { Action } from "@kit/components";
import { counted } from "../app/plural";
import { addToCompare, COMPARE_MAX, compared, removeFromCompare } from "./compare";
import { MODEL_NOUN, type Model } from "./model";

export function modelActions(_go: (to: string) => void): Action<Model>[] {
  return [
    {
      id: "compare", label: "Add to compare", glyph: "columns", keys: "c", section: "edit", bulk: true,
      disabledReason: (ts) => (ts.length > COMPARE_MAX ? `Compare holds ${COMPARE_MAX} models` : ts.every((m) => compared().includes(m.id)) ? "Already in compare" : undefined),
      run: (ts) => ({ message: ts.length === 1 ? `${ts[0].name} added to compare` : `${counted(ts.length, MODEL_NOUN)} added to compare`, undo: addToCompare(ts.map((m) => m.id)) }),
    },
    {
      id: "uncompare", label: "Remove from compare", glyph: "minus", keys: "shift+c", section: "edit",
      disabledReason: (ts) => (ts.some((m) => compared().includes(m.id)) ? undefined : "Not in compare"),
      run: (ts) => ({ message: ts.length === 1 ? `${ts[0].name} removed from compare` : `${counted(ts.length, MODEL_NOUN)} removed from compare`, undo: removeFromCompare(ts.map((m) => m.id)) }),
    },
  ];
}
