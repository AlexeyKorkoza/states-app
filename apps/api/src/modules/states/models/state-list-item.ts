/**
 * One state row in the paginated state list.
 */
export type StateListItem = Readonly<{
  counties: number;
  detail: string;
  population: number;
  state: string;
}>;
