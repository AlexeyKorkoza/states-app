/**
 * One state and its county rows from the supplied JSON.
 * Populations stay independent, including when their totals differ.
 */
export type ImportRecord = Readonly<{
  counties: readonly Readonly<{
    name: string;
    population: number;
  }>[];
  declaredCountyCount: number;
  name: string;
  population: number;
}>;
