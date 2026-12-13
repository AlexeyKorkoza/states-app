import type { RequestHandler } from "express";

import { NOT_FOUND_MESSAGE } from "../constants/constants.js";
import { AppError } from "../errors/app-error.js";

/**
 * Creates the handler for routes that no router matched.
 * @returns Middleware that forwards a not-found application error.
 */
export function createNotFoundHandler(): RequestHandler {
  return (_request, _response, next) => {
    next(
      new AppError({
        code: "NOT_FOUND",
        message: NOT_FOUND_MESSAGE,
        statusCode: 404,
      }),
    );
  };
}
