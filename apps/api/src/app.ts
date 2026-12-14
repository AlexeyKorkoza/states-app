import express, { type Express } from "express";
import type { Logger } from "pino";
import type { DataSource } from "typeorm";

import { type parseEnvironment } from "./core/config/environment.ts";
import { API_ROUTE_PREFIX } from "./core/constants/constants.ts";
import { createErrorLoggingHandler } from "./core/handlers/error-logging.handler.ts";
import { createNotFoundHandler } from "./core/handlers/not-found.handler.ts";
import { createHealthRouter } from "./core/health/health.router.ts";
import { createReadinessRouter } from "./core/health/readiness.router.ts";
import { TypeormReadinessProbe } from "./core/health/typeorm-readiness-probe.ts";
import { createRequestIdMiddleware } from "./core/http/request-id.middleware.ts";
import { createCorsMiddleware } from "./core/middlewares/cors.middleware.ts";
import { createHelmetMiddleware } from "./core/middlewares/helmet.middleware.ts";
import { createJsonBodyMiddleware } from "./core/middlewares/json-body.middleware.ts";
import { createRateLimitMiddleware } from "./core/middlewares/rate-limit.middleware.ts";
import { createRequestLogMiddleware } from "./core/middlewares/request-log.middleware.ts";
import { createOpenApiDocument } from "./core/swagger/openapi-document.ts";
import { createSwaggerRouter } from "./core/swagger/swagger.router.ts";
import { createStatesModule } from "./modules/states/states.module.ts";

type CreateAppDependencies = Readonly<{
  dataSource: DataSource;
  environment: ReturnType<typeof parseEnvironment>;
  logger: Logger;
}>;

/**
 * Creates the Express application with platform middleware.
 * @param dependencies - Validated environment, database, and structured logger.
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
  app.use(
    createReadinessRouter(new TypeormReadinessProbe(dependencies.dataSource)),
  );
  app.use(
    API_ROUTE_PREFIX,
    createStatesModule({
      dataSource: dependencies.dataSource,
      publicApiUrl: dependencies.environment.publicApiUrl,
    }),
  );
  app.use(createSwaggerRouter(createOpenApiDocument()));
  app.use(createNotFoundHandler());
  app.use(createErrorLoggingHandler(dependencies.logger));
  return app;
}
