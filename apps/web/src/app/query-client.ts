import {
  isCancelledError,
  keepPreviousData,
  QueryClient,
} from "@tanstack/react-query";

const QUERY_RETRY_COUNT = 1;
const QUERY_STALE_TIME_MS = 30_000;

function isAbortError(error: unknown): boolean {
  if (isCancelledError(error)) {
    return true;
  }
  return error instanceof Error && error.name === "AbortError";
}

function shouldRetryQuery(failureCount: number, error: Error): boolean {
  if (isAbortError(error)) {
    return false;
  }
  return failureCount < QUERY_RETRY_COUNT;
}

/**
 * Creates a query client with stale-while-revalidate defaults.
 * A new client must be created for each provider mount.
 * @returns The configured query client.
 */
export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        placeholderData: keepPreviousData,
        refetchOnWindowFocus: true,
        retry: shouldRetryQuery,
        staleTime: QUERY_STALE_TIME_MS,
      },
    },
  });
}
