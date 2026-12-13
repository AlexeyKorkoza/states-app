import cors from "cors";
import type { RequestHandler } from "express";

import { REQUEST_ID_HEADER } from "../constants/constants.js";

/**
 * Creates CORS middleware for the configured origin allowlist.
 * @param allowedOrigins - Absolute origins permitted to call the API.
 * @returns Express middleware that never reflects an unlisted origin.
 */
export function createCorsMiddleware(
  allowedOrigins: readonly string[],
): RequestHandler {
  return cors({
    exposedHeaders: [REQUEST_ID_HEADER],
    origin: [...allowedOrigins],
  });
}
