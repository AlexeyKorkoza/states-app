import { type ReactElement } from "react";

import { HighlightedStateList } from "../features/states/components/highlighted-state-list";
import { StateDetailPanel } from "../features/states/components/state-detail-panel";
import { StateList } from "../features/states/components/state-list";
import { StateSearch } from "../features/states/components/state-search";
import { StatesUiProvider } from "../features/states/state/states-ui-provider";

/**
 * Loads states from the API and renders both lists plus the detail panel.
 * @returns The states browsing page.
 */
export function StatesPage(): ReactElement {
  return (
    <StatesUiProvider>
      <main className="grid grid-cols-1 gap-4 p-4 lg:h-dvh lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,2fr)] lg:overflow-hidden">
        <StateList />
        <div className="flex h-full min-h-80 flex-col overflow-hidden rounded-xl border border-amber-200 bg-white shadow-sm lg:min-h-0">
          <StateSearch />
          <HighlightedStateList />
        </div>
        <StateDetailPanel />
      </main>
    </StatesUiProvider>
  );
}
