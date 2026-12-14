import type { CountyRow } from "./county-row.js";

/**
 * One state, its whole-state county aggregates, and one county page.
 */
export type StateDetailRecord = Readonly<{
  counties: readonly CountyRow[];
  countyCount: number | string;
  countyPopulationTotal: number | string;
  id: number;
  name: string;
  population: number | string;
}>;
