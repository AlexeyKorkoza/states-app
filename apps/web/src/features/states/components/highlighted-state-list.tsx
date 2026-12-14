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
    body = <p>No highlighted states.</p>;
  } else if (visibleStates.length === 0) {
    body = <p>No highlighted states match your search.</p>;
  } else {
    body = (
      <ul>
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
    <section aria-label="Highlighted states" id={HIGHLIGHTED_STATES_LIST_ID}>
      <div
        className="h-72 overflow-y-auto"
        data-testid="highlighted-state-list-scroll"
      >
        {body}
      </div>
    </section>
  );
}
