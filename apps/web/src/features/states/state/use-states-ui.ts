import { type ContextType, useContext } from "react";

import { StatesUiContext } from "./states-ui-context";

/**
 * Reads selection, highlights, and List #2 search text.
 * @returns The states UI actions and current values.
 */
export function useStatesUi(): NonNullable<
  ContextType<typeof StatesUiContext>
> {
  const value = useContext(StatesUiContext);
  if (value === null) {
    throw new Error("useStatesUi must be used within StatesUiProvider");
  }
  return value;
}
