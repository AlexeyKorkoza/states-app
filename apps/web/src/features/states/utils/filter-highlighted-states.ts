import type { StatesUiState } from "../state/states-ui-state";

type StateListItem = StatesUiState["highlightedStates"][string];

/**
 * Filters highlighted states by a case-insensitive substring and keeps alphabetical order.
 * @param states - Highlighted states to filter.
 * @param searchText - Raw List #2 search text.
 * @returns Matching states in locale alphabetical order.
 */
export function filterHighlightedStates(
  states: readonly StateListItem[],
  searchText: string,
): StateListItem[] {
  const query = searchText.trim().toLocaleLowerCase();
  const matched =
    query.length === 0
      ? [...states]
      : states.filter((state) => {
          return state.state.toLocaleLowerCase().includes(query);
        });
  return matched.sort((left, right) => {
    return left.state.localeCompare(right.state);
  });
}
