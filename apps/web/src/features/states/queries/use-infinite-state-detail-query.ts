import { useInfiniteQuery } from "@tanstack/react-query";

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
 * Loads county pages for one state detail URL.
 * A missing URL does not request data. A changed URL does not keep the previous state visible.
 * @param detailUrl - Absolute detail URL from the selected state, or null when nothing is selected.
 * @returns The infinite query for that state's counties.
 */
export function useInfiniteStateDetailQuery(detailUrl: string | null) {
  return useInfiniteQuery({
    enabled: detailUrl !== null,
    getNextPageParam: selectNextCountyPage,
    initialPageParam: 1,
    placeholderData: () => {
      return undefined;
    },
    queryFn: ({ pageParam, signal }) => {
      if (detailUrl === null) {
        throw new Error("A state detail URL is required");
      }

      return fetchStateDetailPage(detailUrl, pageParam, signal);
    },
    queryKey: ["state-detail", detailUrl, { pageSize: COUNTY_PAGE_SIZE }],
  });
}
