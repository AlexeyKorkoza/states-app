import type { ReactElement } from "react";

import { useInfiniteStateDetailQuery } from "../queries/use-infinite-state-detail-query";
import { StateDetailService } from "../services/state-detail.service";
import { useStatesUi } from "../state/use-states-ui";
import { StateDetailContent } from "./state-detail-content";

const stateDetailService = new StateDetailService();

/**
 * Shows the selected state's population summary and paginated counties.
 * Nothing is requested until a state is selected.
 * @returns The detail panel for the current selection.
 */
export function StateDetailPanel(): ReactElement {
  const statesUi = useStatesUi();
  const query = useInfiniteStateDetailQuery(statesUi.selectedStateName);
  const pages = query.data?.pages ?? [];
  const summary = pages[0];

  return (
    <section aria-label="State details">
      <StateDetailContent
        canLoadNextPage={stateDetailService.canLoadNextPage({
          hasNextPage: query.hasNextPage,
          isFetchNextPageError: query.isFetchNextPageError,
          isFetchingNextPage: query.isFetchingNextPage,
        })}
        counties={stateDetailService.flattenPages(pages)}
        errorMessage={stateDetailService.readErrorMessage(query.error)}
        hasNextPageError={query.isFetchNextPageError}
        isFetchingNextPage={query.isFetchingNextPage}
        isPending={query.isPending}
        onRetry={(): void => {
          void query.refetch();
        }}
        onRetryNextPage={(): void => {
          void query.fetchNextPage();
        }}
        selectedStateName={statesUi.selectedStateName}
        summary={summary}
      />
    </section>
  );
}
