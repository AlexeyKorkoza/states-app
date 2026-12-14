import { createContext } from "react";

import type { StatesUiState } from "./states-ui-state";

type StateListItem = StatesUiState["highlightedStates"][string];

type StatesUiContextValue = Readonly<{
  highlightedStates: StatesUiState["highlightedStates"];
  searchText: string;
  select: (detailUrl: string) => void;
  selectedDetailUrl: string | null;
  toggleHighlight: (state: StateListItem) => void;
  updateSearch: (searchText: string) => void;
}>;

/**
 * Selection, highlight, and search API for the states page.
 */
export const StatesUiContext = createContext<StatesUiContextValue | null>(null);
