import type { StatesUiAction } from "./states-ui-action";
import type { StatesUiState } from "./states-ui-state";

type StateListItem = StatesUiState["highlightedStates"][string];

function removeHighlight(
  state: StatesUiState,
  stateName: string,
): StatesUiState {
  const highlightedStates: Record<string, StateListItem> = {};
  for (const [name, item] of Object.entries(state.highlightedStates)) {
    if (name !== stateName) {
      highlightedStates[name] = item;
    }
  }

  return { ...state, highlightedStates };
}

/**
 * Updates selection, highlights, and search without mutating the previous state.
 * @param state - Current UI state.
 * @param action - Selection, highlight, or search action.
 * @returns The next UI state.
 */
export function reduceStatesUi(
  state: StatesUiState,
  action: StatesUiAction,
): StatesUiState {
  if (action.type === "select") {
    return { ...state, selectedStateName: action.stateName };
  }
  if (action.type === "update-search") {
    return { ...state, searchText: action.searchText };
  }
  if (Object.hasOwn(state.highlightedStates, action.state.state)) {
    return removeHighlight(state, action.state.state);
  }

  return {
    ...state,
    highlightedStates: {
      ...state.highlightedStates,
      [action.state.state]: action.state,
    },
  };
}
