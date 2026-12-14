import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  render,
  type RenderOptions,
  type RenderResult,
} from "@testing-library/react";
import type { ReactElement, ReactNode } from "react";

type RenderWithProvidersOptions = Omit<RenderOptions, "wrapper">;

type WrapperProps = Readonly<{
  children: ReactNode;
}>;

function createTestQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      mutations: {
        retry: false,
      },
      queries: {
        retry: false,
      },
    },
  });
}

function createWrapper(
  queryClient: QueryClient,
): (props: WrapperProps) => ReactElement {
  function Wrapper(props: WrapperProps): ReactElement {
    return (
      <QueryClientProvider client={queryClient}>
        {props.children}
      </QueryClientProvider>
    );
  }
  return Wrapper;
}

/**
 * Renders UI with a test query client that does not retry failed requests.
 * @param ui - Element to render.
 * @param options - Testing Library render options, excluding a custom wrapper.
 * @returns The Testing Library render result.
 */
export function renderWithProviders(
  ui: ReactElement,
  options: RenderWithProvidersOptions = {},
): RenderResult {
  const queryClient = createTestQueryClient();
  return render(ui, {
    ...options,
    wrapper: createWrapper(queryClient),
  });
}
