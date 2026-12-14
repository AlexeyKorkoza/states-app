import { type ReactElement } from "react";

import { Alert, AlertDescription, AlertTitle } from "../../../shared/ui/alert";
import { Button } from "../../../shared/ui/button";

type StateListNextPageStatusProps = Readonly<{
  hasError: boolean;
  isLoading: boolean;
  onRetry: () => void;
}>;

/**
 * Status for a later page, without removing rows already on screen.
 * @param props - Loading flag, error flag, and retry action.
 * @returns The next-page loading or retry status.
 */
export function StateListNextPageStatus(
  props: StateListNextPageStatusProps,
): ReactElement {
  return (
    <>
      {props.isLoading ? <p role="status">Loading more states</p> : null}
      {props.hasError ? (
        <Alert variant="destructive">
          <AlertTitle>Could not load more states</AlertTitle>
          <AlertDescription>
            Already loaded states are still listed.
          </AlertDescription>
          <Button onClick={props.onRetry} type="button" variant="outline">
            Retry next page
          </Button>
        </Alert>
      ) : null}
    </>
  );
}
