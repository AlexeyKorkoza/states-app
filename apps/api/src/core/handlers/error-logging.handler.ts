import type { ErrorRequestHandler } from "express";
import type { Logger } from "pino";

import { REQUEST_ID_HEADER } from "../constants/constants.js";
import { createErrorHandler } from "../errors/error-handler.js";

/**
 * Logs a failed request, then writes the stable error envelope.
 * @param logger - Structured logger for the request.
 * @returns Express error middleware.
 */
export function createErrorLoggingHandler(logger: Logger): ErrorRequestHandler {
  const handleError = createErrorHandler();
  return (error, request, response, next) => {
    const requestId = response.getHeader(REQUEST_ID_HEADER);
    if (error instanceof Error && error.name === "ZodError") {
      logger.warn(
        { errorName: error.name, requestId },
        "request validation failed",
      );
      handleError(error, request, response, next);
      return;
    }
    logger.error({ err: error, requestId }, "request failed");
    handleError(error, request, response, next);
  };
}
