import { type ReactElement } from "react";

import { useStatesUi } from "../state/use-states-ui";
import { filterHighlightedStates } from "../utils/filter-highlighted-states";
import { HIGHLIGHTED_STATES_LIST_ID } from "./highlighted-states-list-id";
import { StateRow } from "./state-row";

/**
 * Highlighted-only State List #2. Search text filters this list locally.
 * @returns The bounded list of highlighted states, or an empty-state message.
 */
export function HighlightedStateList(): ReactElement {
  const statesUi = useStatesUi();
  const highlightedStates = Object.values(statesUi.highlightedStates);
  const visibleStates = filterHighlightedStates(
    highlightedStates,
    statesUi.searchText,
  );
  let body: ReactElement;
  if (highlightedStates.length === 0) {
    body = (
      <p className="px-4 py-6 text-sm text-amber-900">No highlighted states.</p>
    );
  } else if (visibleStates.length === 0) {
    body = (
      <p className="px-4 py-6 text-sm text-amber-900">
        No highlighted states match your search.
      </p>
    );
  } else {
    body = (
      <ul className="flex flex-col gap-1 p-2">
        {visibleStates.map((item) => {
          return (
            <li key={item.state}>
              <StateRow
                isHighlighted
                isSelected={statesUi.selectedStateName === item.state}
                onSelect={(): void => {
                  statesUi.select(item.state);
                }}
                onToggleHighlight={(): void => {
                  statesUi.toggleHighlight(item);
                }}
                stateName={item.state}
              />
            </li>
          );
        })}
      </ul>
    );
  }

  return (
    <section
      aria-label="Highlighted states"
      className="flex min-h-0 flex-1 flex-col"
      id={HIGHLIGHTED_STATES_LIST_ID}
    >
      <div className="border-b border-amber-100 bg-amber-50 px-4 py-3">
        <h2 className="text-sm font-semibold text-amber-950">
          Highlighted states
        </h2>
        <p className="mt-1 text-xs text-amber-800">
          Search applies only to this list.
        </p>
      </div>
      <div
        className="h-72 min-h-0 flex-1 overflow-y-auto"
        data-testid="highlighted-state-list-scroll"
      >
        {body}
      </div>
    </section>
  );
}
