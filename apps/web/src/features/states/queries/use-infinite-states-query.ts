import { useInfiniteQuery } from "@tanstack/react-query";

import { fetchStatePage } from "../api/fetch-state-page";
import { statePageSchema } from "../api/state-page.schema";

const STATE_PAGE_SIZE = 20;

type StatePage = ReturnType<typeof statePageSchema.parse>;

function selectNextStatePage(lastPage: StatePage): number | undefined {
  if (!lastPage.pagination.hasNextPage) {
    return undefined;
  }

  return lastPage.pagination.page + 1;
}

/**
 * Loads state pages as an infinite query keyed by page size.
 * @returns The infinite query for State List #1.
 */
export function useInfiniteStatesQuery() {
  return useInfiniteQuery({
    getNextPageParam: selectNextStatePage,
    initialPageParam: 1,
    queryFn: ({ pageParam, signal }) => {
      return fetchStatePage(pageParam, signal);
    },
    queryKey: ["states", { pageSize: STATE_PAGE_SIZE }],
  });
}
