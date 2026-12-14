import { type ReactElement } from "react";

import { HighlightedStateList } from "../features/states/components/highlighted-state-list";
import { StateList } from "../features/states/components/state-list";
import { StateSearch } from "../features/states/components/state-search";
import { StatesUiProvider } from "../features/states/state/states-ui-provider";

/**
 * Loads states from the API and renders both lists.
 * @returns The states browsing page.
 */
export function StatesPage(): ReactElement {
  return (
    <StatesUiProvider>
      <main className="grid gap-6 p-4 md:grid-cols-2">
        <StateList />
        <div className="flex flex-col gap-3">
          <StateSearch />
          <HighlightedStateList />
        </div>
      </main>
    </StatesUiProvider>
  );
}
