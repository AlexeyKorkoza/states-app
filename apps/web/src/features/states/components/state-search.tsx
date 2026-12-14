import { type ReactElement } from "react";

import { Input } from "../../../shared/ui/input";
import { useStatesUi } from "../state/use-states-ui";
import { HIGHLIGHTED_STATES_LIST_ID } from "./highlighted-states-list-id";

/**
 * Search field for highlighted states. Filtering stays local to List #2.
 * @returns The controlled highlighted-state search input.
 */
export function StateSearch(): ReactElement {
  const { searchText, updateSearch } = useStatesUi();

  return (
    <Input
      aria-controls={HIGHLIGHTED_STATES_LIST_ID}
      aria-label="Search highlighted states"
      className="h-10 rounded-none border-0 border-b border-amber-200 bg-amber-50 px-4 shadow-none focus-visible:border-amber-400 focus-visible:ring-0"
      onChange={(event): void => {
        updateSearch(event.target.value);
      }}
      placeholder="Search highlighted states"
      type="search"
      value={searchText}
    />
  );
}
