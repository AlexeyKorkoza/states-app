import type { RequestHandler } from "express";
import { rateLimit } from "express-rate-limit";

import {
  RATE_LIMIT_MAX_REQUESTS,
  RATE_LIMIT_WINDOW_MS,
} from "../constants/constants.ts";

/**
 * Creates the shared request rate limiter.
 * @returns Express middleware that allows 100 requests per 15 minutes.
 */
export function createRateLimitMiddleware(): RequestHandler {
  return rateLimit({
    legacyHeaders: false,
    limit: RATE_LIMIT_MAX_REQUESTS,
    standardHeaders: true,
    windowMs: RATE_LIMIT_WINDOW_MS,
  });
}
