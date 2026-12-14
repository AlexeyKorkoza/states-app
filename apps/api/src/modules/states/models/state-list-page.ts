import type { PaginationMetadata } from "./pagination-metadata.ts";
import type { StateListItem } from "./state-list-item.ts";

/**
 * One page of states and its pagination metadata.
 */
export type StateListPage = Readonly<{
  items: readonly StateListItem[];
  pagination: PaginationMetadata;
}>;
