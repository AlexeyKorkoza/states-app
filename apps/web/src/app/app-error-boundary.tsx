import type { ReactElement, ReactNode } from "react";
import { ErrorBoundary, type FallbackProps } from "react-error-boundary";

const ERROR_MESSAGE = "Something went wrong.";
const RESET_LABEL = "Try again";

type AppErrorBoundaryProps = Readonly<{
  children: ReactNode;
  onReset: () => void;
}>;

function ErrorFallback(props: FallbackProps): ReactElement {
  return (
    <main role="alert">
      <p>{ERROR_MESSAGE}</p>
      <button
        type="button"
        onClick={() => {
          props.resetErrorBoundary();
        }}
      >
        {RESET_LABEL}
      </button>
    </main>
  );
}

/**
 * Function component that catches unexpected render failures.
 * Reset runs the query error reset and then clears this boundary.
 * @param props - Children to protect and the query reset callback.
 * @returns The error boundary.
 */
export function AppErrorBoundary(props: AppErrorBoundaryProps): ReactElement {
  return (
    <ErrorBoundary FallbackComponent={ErrorFallback} onReset={props.onReset}>
      {props.children}
    </ErrorBoundary>
  );
}
