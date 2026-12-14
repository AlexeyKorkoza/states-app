import type { ReactElement } from "react";

/**
 * Shown before a state is selected.
 * @returns The prompt to select a state.
 */
export function StateDetailPrompt(): ReactElement {
  return <p>Select a state to see its population and counties.</p>;
}
