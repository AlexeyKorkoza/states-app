import type { ReactElement } from "react";

/**
 * Shown before a state is selected.
 * @returns The prompt to select a state.
 */
export function StateDetailPrompt(): ReactElement {
  return (
    <p className="m-4 rounded-lg border border-dashed border-teal-300 bg-teal-50 px-4 py-8 text-sm text-teal-900">
      Select a state to see its population and counties.
    </p>
  );
}
