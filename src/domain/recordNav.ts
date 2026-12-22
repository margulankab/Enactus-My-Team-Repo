// What a model's own page needs to know about the list it was opened from (D-260): the ids in order and the name of the filter, so
// the pager steps through exactly that list and says "3 of 25 in Open weights". Opened from an address, it steps through every model.

import { store } from "../app/session";

export type RecordNav = { ids: readonly string[]; scope?: string };

export const recordNav = store<RecordNav | null>(null);
