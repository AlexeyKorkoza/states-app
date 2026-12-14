import type { GetStateDetailInput } from "../types/get-state-detail-input.ts";
import type { ListStatesInput } from "../types/list-states-input.ts";
import type { ListStatesResult } from "../types/list-states-result.ts";
import type { StateDetailRecord } from "../types/state-detail-record.ts";

/**
 * Read port for paginated state and county queries.
 */
export interface StatesRepository {
  /**
   * Lists one page of states with each state's county count.
   * @param input - Limit and offset for the state page.
   * @returns The page rows and the total number of states.
   */
  listStates(input: ListStatesInput): Promise<ListStatesResult>;

  /**
   * Loads one state, whole-state county aggregates, and one county page.
   * @param input - Normalized state name and the county page window.
   * @returns The matching state, or undefined when none exists.
   */
  getStateDetail(
    input: GetStateDetailInput,
  ): Promise<StateDetailRecord | undefined>;
}
