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
    <section aria-label="All states">
      <div
        className="h-72 overflow-y-auto"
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
          selectedDetailUrl={statesUi.selectedDetailUrl}
        />
        {items.length > 0 ? (
          <div aria-hidden="true" className="h-px" ref={sentinelRef} />
        ) : null}
      </div>
    </section>
  );
}
