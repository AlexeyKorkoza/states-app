import type { CountyListItem } from "./county-list-item.ts";
import type { PaginationMetadata } from "./pagination-metadata.ts";

/**
 * One state, its whole-state county totals, and one county page.
 */
export type StateDetail = Readonly<{
  counties: number;
  countyPopulation: number;
  items: readonly CountyListItem[];
  pagination: PaginationMetadata;
  population: number;
  populationMatch: boolean;
  state: string;
}>;
