import express, { type Express } from "express";
import type { Logger } from "pino";

import { type parseEnvironment } from "./core/config/environment.js";
import { createErrorLoggingHandler } from "./core/handlers/error-logging.handler.js";
import { createNotFoundHandler } from "./core/handlers/not-found.handler.js";
import { createHealthRouter } from "./core/health/health.router.js";
import { createRequestIdMiddleware } from "./core/http/request-id.middleware.js";
import { createCorsMiddleware } from "./core/middlewares/cors.middleware.js";
import { createHelmetMiddleware } from "./core/middlewares/helmet.middleware.js";
import { createJsonBodyMiddleware } from "./core/middlewares/json-body.middleware.js";
import { createRateLimitMiddleware } from "./core/middlewares/rate-limit.middleware.js";
import { createRequestLogMiddleware } from "./core/middlewares/request-log.middleware.js";

type CreateAppDependencies = Readonly<{
  environment: ReturnType<typeof parseEnvironment>;
  logger: Logger;
}>;

/**
 * Creates the Express application with platform middleware.
 * @param dependencies - Validated environment and structured logger.
 * @returns The configured application.
 */
export function createApp(dependencies: CreateAppDependencies): Express {
  const app = express();
  app.disable("x-powered-by");
  app.use(createRequestIdMiddleware());
  app.use(createHelmetMiddleware());
  app.use(createCorsMiddleware(dependencies.environment.allowedOrigins));
  app.use(createRateLimitMiddleware());
  app.use(createJsonBodyMiddleware());
  app.use(createRequestLogMiddleware(dependencies.logger));
  app.use(createHealthRouter());
  app.use(createNotFoundHandler());
  app.use(createErrorLoggingHandler(dependencies.logger));
  return app;
}
