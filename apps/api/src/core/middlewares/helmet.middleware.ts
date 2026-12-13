import type { RequestHandler } from "express";
import helmet from "helmet";

/**
 * Creates the platform security-header middleware.
 * @returns Express middleware.
 */
export function createHelmetMiddleware(): RequestHandler {
  return helmet();
}
