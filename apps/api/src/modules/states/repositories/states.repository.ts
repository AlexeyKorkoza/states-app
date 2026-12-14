type ListStatesInput = Readonly<{
  limit: number;
  offset: number;
}>;

type StateListRow = Readonly<{
  countyCount: number | string;
  id: number;
  name: string;
  population: number | string;
}>;

type ListStatesResult = Readonly<{
  items: readonly StateListRow[];
  totalItems: number | string;
}>;

type GetStateDetailInput = Readonly<{
  countyLimit: number;
  countyOffset: number;
  stateName: string;
}>;

type CountyRow = Readonly<{
  id: number;
  name: string;
  population: number | string;
}>;

type StateDetailRecord = Readonly<{
  counties: readonly CountyRow[];
  countyCount: number | string;
  countyPopulationTotal: number | string;
  id: number;
  name: string;
  population: number | string;
}>;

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
