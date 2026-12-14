import type { QueryClient } from "@tanstack/react-query";

import { fetchStateDetailPage } from "../api/fetch-state-detail-page";
import { stateDetailPageSchema } from "../api/state-detail-page.schema";

const COUNTY_PAGE_SIZE = 50;

type StateDetailPage = ReturnType<typeof stateDetailPageSchema.parse>;

function selectNextCountyPage(lastPage: StateDetailPage): number | undefined {
  if (!lastPage.pagination.hasNextPage) {
    return undefined;
  }
  return lastPage.pagination.page + 1;
}

/**
 * Prefetches the first county page for a state detail URL.
 * @param queryClient - Cache that should receive the first detail page.
 * @param detailUrl - Absolute detail URL returned by the state list.
 */
export async function prefetchStateDetail(
  queryClient: QueryClient,
  detailUrl: string,
): Promise<void> {
  await queryClient.prefetchInfiniteQuery({
    getNextPageParam: selectNextCountyPage,
    initialPageParam: 1,
    queryFn: ({ pageParam, signal }) => {
      return fetchStateDetailPage(detailUrl, pageParam, signal);
    },
    queryKey: ["state-detail", detailUrl, { pageSize: COUNTY_PAGE_SIZE }],
  });
}
