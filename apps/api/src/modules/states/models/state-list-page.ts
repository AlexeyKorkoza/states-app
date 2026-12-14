import type { PaginationMetadata } from "./pagination-metadata.js";
import type { StateListItem } from "./state-list-item.js";

/**
 * One page of states and its pagination metadata.
 */
export type StateListPage = Readonly<{
  items: readonly StateListItem[];
  pagination: PaginationMetadata;
}>;
