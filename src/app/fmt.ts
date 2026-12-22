// One formatter for the whole app (D-142). Numbers, dates and relative times come from the kit's formatter in British English;
// "now" is the day the data was retrieved, so "3 days ago" on a story stays true to the snapshot. A screen never builds a number string.
import { makeFormat, type Format } from "@kit/format";
import { DATA_AS_OF } from "../domain/data";

/** The moment the data describes: noon on the retrieval day. */
export const ASOF = new Date(`${DATA_AS_OF}T12:00:00Z`);

export const fmt: Format = makeFormat("en-GB", { now: () => ASOF, timeZone: "UTC" });

/** A calendar date with no time of day ("2026-12-21") as "21 Dec", the same day in every time zone. */
export const dayText = (iso: string): string => fmt.date(new Date(`${iso}T12:00:00Z`));

/** A calendar date with its year: "21 Dec 2026". */
export const longDay = (iso: string): string => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(`${iso}T12:00:00Z`));

// canon-gap: the kit's money format is euros only; model prices are list prices in US dollars, so they are formatted here.
const usd2 = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2, maximumFractionDigits: 2 });
const usd0 = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
/** US dollars: two decimals under a hundred, whole dollars from a hundred. */
export const usd = (n: number): string => (Math.abs(n) >= 100 ? usd0.format(n) : usd2.format(n));

const one = new Intl.NumberFormat("en-GB", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const upToOne = new Intl.NumberFormat("en-GB", { maximumFractionDigits: 1 });
/** A score out of a hundred with one decimal: "64.8". */
export const score = (n: number): string => one.format(n);
/** A percentage score with one decimal: "73.2%". */
export const pctScore = (n: number): string => `${one.format(n)}%`;
/** A context window in thousands of tokens: "1M", "1.1M", "500K". */
export const ctx = (k: number): string => (k >= 1000 ? `${upToOne.format(k / 1000)}M` : `${fmt.int(k)}K`);
/** Output speed: "128 tok/s". */
export const tps = (n: number): string => `${fmt.int(n)} tok/s`;
/** Seconds: "1.2 s", "244 s". */
export const secs = (n: number): string => (n >= 100 ? `${fmt.int(n)} s` : `${one.format(n)} s`);
