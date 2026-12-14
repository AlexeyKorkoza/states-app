import type { CountyListItem } from "./county-list-item.js";
import type { PaginationMetadata } from "./pagination-metadata.js";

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
