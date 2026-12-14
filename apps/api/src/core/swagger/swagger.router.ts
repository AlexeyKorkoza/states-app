import type { NextFunction, Request, Response, Router } from "express";
import { Router as createRouter } from "express";
import swaggerUi from "swagger-ui-express";

import { createOpenApiDocument } from "./openapi-document.ts";

const SWAGGER_CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "img-src 'self' data:",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
].join("; ");

type OpenApiDocument = ReturnType<typeof createOpenApiDocument>;

function allowSwaggerAssets(
  _request: Request,
  response: Response,
  next: NextFunction,
): void {
  response.setHeader(
    "Content-Security-Policy",
    SWAGGER_CONTENT_SECURITY_POLICY,
  );
  response.removeHeader("Cross-Origin-Embedder-Policy");
  next();
}

/**
 * Serves Swagger UI and the in-memory OpenAPI document.
 * @param document - OpenAPI document generated from the runtime schemas.
 * @returns A router for `GET /docs` and `GET /docs/openapi.json`.
 */
export function createSwaggerRouter(document: OpenApiDocument): Router {
  const router = createRouter();
  router.get("/docs/openapi.json", (_request, response) => {
    response.status(200).json(document);
  });
  router.use(
    "/docs",
    allowSwaggerAssets,
    ...swaggerUi.serve,
    swaggerUi.setup(document),
  );
  return router;
}
