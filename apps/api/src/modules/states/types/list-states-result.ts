import type { StateListRow } from "./state-list-row.js";

/**
 * One page of state rows and the total number of states.
 */
export type ListStatesResult = Readonly<{
  items: readonly StateListRow[];
  totalItems: number | string;
}>;
