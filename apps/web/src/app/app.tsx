import type { ReactElement } from "react";

import { StatesPage } from "../pages/states-page";

/**
 * Root application shell.
 * The shell is at least one viewport tall. The states page locks to that
 * viewport on desktop and stacks on smaller screens.
 * @returns The states page that requests data from the API.
 */
export function App(): ReactElement {
  return (
    <div className="min-h-dvh bg-slate-100">
      <StatesPage />
    </div>
  );
}
