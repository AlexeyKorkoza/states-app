/**
 * Normalized state name and the county page window.
 */
export type GetStateDetailInput = Readonly<{
  countyLimit: number;
  countyOffset: number;
  stateName: string;
}>;
