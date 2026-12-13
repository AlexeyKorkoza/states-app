import cors from "cors";
import express, {
  type ErrorRequestHandler,
  type Express,
  type RequestHandler,
} from "express";
import { rateLimit } from "express-rate-limit";
import helmet from "helmet";
import type { Logger } from "pino";

import { type parseEnvironment } from "./core/config/environment.js";
import { AppError } from "./core/errors/app-error.js";
import { createErrorHandler } from "./core/errors/error-handler.js";
import { createHealthRouter } from "./core/health/health.router.js";
import { createRequestIdMiddleware } from "./core/http/request-id.middleware.js";

const JSON_BODY_LIMIT = "100kb";
const MILLISECONDS_PER_MINUTE = 60_000;
const NOT_FOUND_MESSAGE = "Resource not found";
const RATE_LIMIT_MAX_REQUESTS = 100;
const RATE_LIMIT_WINDOW_MINUTES = 15;
const RATE_LIMIT_WINDOW_MS =
  RATE_LIMIT_WINDOW_MINUTES * MILLISECONDS_PER_MINUTE;
const REQUEST_ID_HEADER = "x-request-id";

type CreateAppDependencies = Readonly<{
  environment: ReturnType<typeof parseEnvironment>;
  logger: Logger;
}>;

function createNotFoundHandler(): RequestHandler {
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

function createRequestLogMiddleware(logger: Logger): RequestHandler {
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

function createErrorLoggingHandler(logger: Logger): ErrorRequestHandler {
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

/**
 * Creates the Express application with platform middleware.
 * @param dependencies - Validated environment and structured logger.
 * @returns The configured application.
 */
export function createApp(dependencies: CreateAppDependencies): Express {
  const app = express();
  app.disable("x-powered-by");
  app.use(createRequestIdMiddleware());
  app.use(helmet());
  app.use(
    cors({
      exposedHeaders: [REQUEST_ID_HEADER],
      origin: [...dependencies.environment.allowedOrigins],
    }),
  );
  app.use(
    rateLimit({
      legacyHeaders: false,
      limit: RATE_LIMIT_MAX_REQUESTS,
      standardHeaders: true,
      windowMs: RATE_LIMIT_WINDOW_MS,
    }),
  );
  app.use(express.json({ limit: JSON_BODY_LIMIT }));
  app.use(createRequestLogMiddleware(dependencies.logger));
  app.use(createHealthRouter());
  app.use(createNotFoundHandler());
  app.use(createErrorLoggingHandler(dependencies.logger));
  return app;
}
