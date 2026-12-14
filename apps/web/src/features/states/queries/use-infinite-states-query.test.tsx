import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import type { ReactElement, ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { fetchStatePage } from "../api/fetch-state-page";
import { useInfiniteStatesQuery } from "./use-infinite-states-query";

vi.mock("../api/fetch-state-page", () => {
  return {
    fetchStatePage: vi.fn(),
  };
});

const fetchStatePageMock = vi.mocked(fetchStatePage);

const firstPage = {
  items: [
    {
      counties: 1,
      detail: "http://localhost:3000/api/state/Alabama",
      population: 10,
      state: "Alabama",
    },
  ],
  pagination: {
    hasNextPage: true,
    hasPreviousPage: false,
    page: 1,
    pageSize: 20,
    totalItems: 2,
    totalPages: 2,
  },
};

const lastPage = {
  items: [
    {
      counties: 1,
      detail: "http://localhost:3000/api/state/Wyoming",
      population: 20,
      state: "Wyoming",
    },
  ],
  pagination: {
    hasNextPage: false,
    hasPreviousPage: true,
    page: 2,
    pageSize: 20,
    totalItems: 2,
    totalPages: 2,
  },
};

function renderStatesQuery(): {
  queryClient: QueryClient;
  result: { current: ReturnType<typeof useInfiniteStatesQuery> };
} {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  function Wrapper(props: Readonly<{ children: ReactNode }>): ReactElement {
    return (
      <QueryClientProvider client={queryClient}>
        {props.children}
      </QueryClientProvider>
    );
  }
  const rendered = renderHook(
    () => {
      return useInfiniteStatesQuery();
    },
    { wrapper: Wrapper },
  );
  return { queryClient, result: rendered.result };
}

describe("useInfiniteStatesQuery", () => {
  beforeEach(() => {
    fetchStatePageMock.mockReset();
  });

  it("requests the first page with an abort signal and a stable query key", async () => {
    fetchStatePageMock.mockResolvedValue(firstPage);
    const { result, queryClient } = renderStatesQuery();

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(fetchStatePageMock).toHaveBeenCalledWith(1, expect.any(AbortSignal));
    expect(queryClient.getQueryCache().getAll()[0]?.queryKey).toEqual([
      "states",
      { pageSize: 20 },
    ]);
    expect(result.current.hasNextPage).toBe(true);
  });

  it("selects the next page and stops on the terminal page", async () => {
    fetchStatePageMock
      .mockResolvedValueOnce(firstPage)
      .mockResolvedValueOnce(lastPage);
    const { result } = renderStatesQuery();

    await waitFor(() => {
      expect(result.current.hasNextPage).toBe(true);
    });
    await result.current.fetchNextPage();
    await waitFor(() => {
      expect(result.current.hasNextPage).toBe(false);
    });

    expect(fetchStatePageMock).toHaveBeenNthCalledWith(
      2,
      2,
      expect.any(AbortSignal),
    );
    expect(result.current.data?.pages).toEqual([firstPage, lastPage]);
  });
});
