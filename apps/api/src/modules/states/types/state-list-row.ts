/**
 * One state row, including a driver aggregate for its county count.
 */
export type StateListRow = Readonly<{
  countyCount: number | string;
  id: number;
  name: string;
  population: number | string;
}>;
