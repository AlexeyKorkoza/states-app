import type { StatesUiState } from "./states-ui-state";

type StateListItem = StatesUiState["highlightedStates"][string];

/**
 * Actions shared by both state lists.
 */
export type StatesUiAction =
  | Readonly<{ detailUrl: string; type: "select" }>
  | Readonly<{ state: StateListItem; type: "toggle-highlight" }>
  | Readonly<{ searchText: string; type: "update-search" }>;
