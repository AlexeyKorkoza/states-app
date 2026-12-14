import {
  QueryClientProvider,
  QueryErrorResetBoundary,
} from "@tanstack/react-query";
import { type ReactElement, type ReactNode, useState } from "react";

import { AppErrorBoundary } from "./app-error-boundary";
import { createQueryClient } from "./query-client";

type QueryProviderProps = Readonly<{
  children: ReactNode;
}>;

/**
 * Provides a fresh query client, query error reset, and the application error boundary.
 * @param props - Provider children.
 * @returns The provider tree.
 */
export function QueryProvider(props: QueryProviderProps): ReactElement {
  const [queryClient] = useState(() => {
    return createQueryClient();
  });
  return (
    <QueryClientProvider client={queryClient}>
      <QueryErrorResetBoundary>
        {({ reset }) => {
          return (
            <AppErrorBoundary onReset={reset}>
              {props.children}
            </AppErrorBoundary>
          );
        }}
      </QueryErrorResetBoundary>
    </QueryClientProvider>
  );
}
