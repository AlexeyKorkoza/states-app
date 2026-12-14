import { type ReactElement, useRef } from "react";

import { useInfiniteScrollTrigger } from "../../../shared/hooks/use-infinite-scroll-trigger";
import { useInfiniteStatesQuery } from "../queries/use-infinite-states-query";
import { StateListService } from "../services/state-list.service";
import { useStatesUi } from "../state/use-states-ui";
import { StateListContent } from "./state-list-content";

const stateListService = new StateListService();

/**
 * Paginated State List #1. Previously loaded rows stay visible while later pages load.
 * @returns The bounded, infinitely scrolling list of all states.
 */
export function StateList(): ReactElement {
  const query = useInfiniteStatesQuery();
  const statesUi = useStatesUi();
  const scrollRootRef = useRef<HTMLDivElement | null>(null);
  const items = stateListService.flattenPages(query.data?.pages ?? []);
  const canLoadNextPage = stateListService.canLoadNextPage({
    hasNextPage: query.hasNextPage,
    isFetchNextPageError: query.isFetchNextPageError,
    isFetchingNextPage: query.isFetchingNextPage,
  });
  const sentinelRef = useInfiniteScrollTrigger({
    isEnabled: canLoadNextPage,
    onIntersect(): void {
      void query.fetchNextPage();
    },
    rootRef: scrollRootRef,
  });

  return (
    <section
      aria-label="All states"
      className="flex flex-col overflow-hidden rounded-xl border border-sky-200 bg-white shadow-sm lg:h-full lg:min-h-0"
    >
      <div className="border-b border-sky-100 bg-sky-50 px-4 py-3">
        <h2 className="text-sm font-semibold text-sky-950">All states</h2>
        <p className="mt-1 text-xs text-sky-800">
          Click to select. Double-click or Space to highlight.
        </p>
      </div>
      <div
        className="h-72 max-h-72 shrink-0 overflow-y-auto md:h-96 md:max-h-96 lg:h-auto lg:max-h-none lg:min-h-0 lg:flex-1"
        data-testid="state-list-scroll"
        ref={scrollRootRef}
      >
        <StateListContent
          errorMessage={stateListService.readErrorMessage(query.error)}
          hasNextPageError={query.isFetchNextPageError}
          highlightedStates={statesUi.highlightedStates}
          isError={query.isError}
          isFetchingNextPage={query.isFetchingNextPage}
          isPending={query.isPending}
          items={items}
          onRetry={(): void => {
            void query.refetch();
          }}
          onRetryNextPage={(): void => {
            void query.fetchNextPage();
          }}
          onSelect={statesUi.select}
          onToggleHighlight={statesUi.toggleHighlight}
          selectedStateName={statesUi.selectedStateName}
        />
        {items.length > 0 ? (
          <div aria-hidden="true" className="h-px" ref={sentinelRef} />
        ) : null}
      </div>
    </section>
  );
}
