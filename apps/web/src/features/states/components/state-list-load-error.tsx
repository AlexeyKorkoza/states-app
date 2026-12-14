import { type ReactElement } from "react";

import { Alert, AlertDescription, AlertTitle } from "../../../shared/ui/alert";
import { Button } from "../../../shared/ui/button";

type StateListLoadErrorProps = Readonly<{
  message: string;
  onRetry: () => void;
}>;

/**
 * Retryable error shown when the first state page fails.
 * @param props - Error message and retry action.
 * @returns The initial list error alert.
 */
export function StateListLoadError(
  props: StateListLoadErrorProps,
): ReactElement {
  return (
    <Alert variant="destructive">
      <AlertTitle>Could not load states</AlertTitle>
      <AlertDescription>{props.message}</AlertDescription>
      <Button onClick={props.onRetry} type="button" variant="outline">
        Retry
      </Button>
    </Alert>
  );
}
