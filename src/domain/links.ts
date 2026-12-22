// "Show this on the other screen": every jump between screens is named here once, so a screen says showModel(id) and never builds
// an address. The receiving screen reads it when it mounts (openParam and filterParam in app/router.ts).

import { showOn } from "../app/router";

/** The model list with this model selected and its inspector open. */
export const showModel = (id: string): string => showOn("/models", { open: id });
/** The model list filtered to one lab. */
export const showLab = (lab: string): string => showOn("/models", { lab });
/** A model as its own page: Enter on a row opens it. */
export const showRecord = (id: string): string => showOn("/model", { open: id });
/** The news with this story open. */
export const showStory = (id: string): string => showOn("/news", { open: id });
export const showCompare = (): string => "/compare";

/** The record page's address while it shows another model: same path, the model now on screen. */
export function replaceRecordAddress(id: string): void {
  const url = new URL(window.location.href);
  url.searchParams.set("open", id);
  window.history.replaceState(null, "", url);
}

/** Another record on the page that is already open: a new history entry, so Back returns to the one before. */
export function pushRecordAddress(id: string): void {
  const url = new URL(window.location.href);
  url.searchParams.set("open", id);
  window.history.pushState(null, "", url);
}
