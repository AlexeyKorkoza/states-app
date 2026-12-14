import { type ReactElement, type ReactNode, useReducer } from "react";

import { StatesUiContext } from "./states-ui-context";
import { reduceStatesUi } from "./states-ui-reducer";
import type { StatesUiState } from "./states-ui-state";

const initialState: StatesUiState = {
  highlightedStates: {},
  searchText: "",
  selectedStateName: null,
};

type StatesUiProviderProps = Readonly<{
  children: ReactNode;
}>;

/**
 * Stores selected state, highlights, and List #2 search text in memory.
 * @param props - Provider children.
 * @returns The UI state provider.
 */
export function StatesUiProvider(props: StatesUiProviderProps): ReactElement {
  const [state, dispatch] = useReducer(reduceStatesUi, initialState);

  return (
    <StatesUiContext.Provider
      value={{
        highlightedStates: state.highlightedStates,
        searchText: state.searchText,
        select(stateName: string): void {
          dispatch({ stateName, type: "select" });
        },
        selectedStateName: state.selectedStateName,
        toggleHighlight(
          item: StatesUiState["highlightedStates"][string],
        ): void {
          dispatch({ state: item, type: "toggle-highlight" });
        },
        updateSearch(searchText: string): void {
          dispatch({ searchText, type: "update-search" });
        },
      }}
    >
      {props.children}
    </StatesUiContext.Provider>
  );
}
