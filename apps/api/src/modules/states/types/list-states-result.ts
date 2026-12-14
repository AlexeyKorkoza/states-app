import type { StateListRow } from "./state-list-row.ts";

/**
 * One page of state rows and the total number of states.
 */
export type ListStatesResult = Readonly<{
  items: readonly StateListRow[];
  totalItems: number | string;
}>;
