import { type ReactElement } from "react";

import { Input } from "../../../shared/ui/input";
import { useStatesUi } from "../state/use-states-ui";

/**
 * Search field for highlighted states. Filtering stays local to List #2.
 * @returns The controlled highlighted-state search input.
 */
export function StateSearch(): ReactElement {
  const { searchText, updateSearch } = useStatesUi();

  return (
    <Input
      aria-label="Search highlighted states"
      onChange={(event): void => {
        updateSearch(event.target.value);
      }}
      placeholder="Search highlighted states"
      type="search"
      value={searchText}
    />
  );
}
