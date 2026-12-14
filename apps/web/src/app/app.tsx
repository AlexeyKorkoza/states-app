import type { ReactElement } from "react";

import { StatesPage } from "../pages/states-page";

/**
 * Root application shell.
 * @returns The states page that requests data from the API.
 */
export function App(): ReactElement {
  return <StatesPage />;
}
