import type { RequestHandler } from "express";
import type { Logger } from "pino";

import { REQUEST_ID_HEADER } from "../constants/constants.ts";

/**
 * Logs each completed request with its method, path, status, and request id.
 * @param logger - Structured logger for the request.
 * @returns Express middleware.
 */
export function createRequestLogMiddleware(logger: Logger): RequestHandler {
  return (request, response, next) => {
    response.on("finish", () => {
      logger.info(
        {
          method: request.method,
          path: request.originalUrl,
          requestId: response.getHeader(REQUEST_ID_HEADER),
          statusCode: response.statusCode,
        },
        "request completed",
      );
    });
    next();
  };
}
