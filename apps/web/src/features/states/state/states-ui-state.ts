import type { z } from "zod";

import { stateListItemSchema } from "../api/state-list-item.schema";

type StateListItem = z.infer<typeof stateListItemSchema>;

/**
 * Selected state name, highlights indexed by that name, and List #2 search text.
 */
export type StatesUiState = Readonly<{
  highlightedStates: Readonly<Record<string, StateListItem>>;
  searchText: string;
  selectedStateName: string | null;
}>;
