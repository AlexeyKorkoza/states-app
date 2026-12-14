import { setupServer } from "msw/node";

/**
 * Mock Service Worker server used by web unit tests.
 */
export const server = setupServer();
