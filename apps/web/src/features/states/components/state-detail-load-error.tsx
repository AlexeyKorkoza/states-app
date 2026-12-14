import type { ReactElement } from "react";

import { Alert, AlertDescription, AlertTitle } from "../../../shared/ui/alert";
import { Button } from "../../../shared/ui/button";

type StateDetailLoadErrorProps = Readonly<{
  message: string;
  onRetry: () => void;
}>;

/**
 * Retryable error shown when the first county page fails.
 * @param props - Error message and retry action.
 * @returns The initial detail error alert.
 */
export function StateDetailLoadError(
  props: StateDetailLoadErrorProps,
): ReactElement {
  return (
    <Alert variant="destructive">
      <AlertTitle>Could not load state details</AlertTitle>
      <AlertDescription>{props.message}</AlertDescription>
      <Button onClick={props.onRetry} type="button" variant="outline">
        Retry
      </Button>
    </Alert>
  );
}
