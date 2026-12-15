import {
  OpenApiGeneratorV31,
  OpenAPIRegistry,
} from "@asteasolutions/zod-to-openapi";
import { z, type ZodType } from "zod";

import { listStatesQuerySchema } from "../../modules/states/schemas/list-states-query.schema.ts";
import { stateDetailParamsSchema } from "../../modules/states/schemas/state-detail-params.schema.ts";
import { stateDetailQuerySchema } from "../../modules/states/schemas/state-detail-query.schema.ts";
import { stateResponseSchema } from "../../modules/states/schemas/state-response.schema.ts";
import { API_ROUTE_PREFIX } from "../constants/constants.ts";

const SWAGGER_UI_PATH = `${API_ROUTE_PREFIX}/swagger`;

const REQUEST_ID_EXAMPLE = "4f8b1c0e-6d2a-4b7e-9c11-2a5d7e8f9012";

const STATE_LIST_EXAMPLE = {
  items: [
    {
      counties: 67,
      population: 5024279,
      state: "Alabama",
    },
  ],
  pagination: {
    hasNextPage: true,
    page: 1,
    pageSize: 20,
    totalItems: 51,
    totalPages: 3,
  },
};

const STATE_DETAIL_EXAMPLE = {
  counties: 67,
  countyPopulation: 5024279,
  items: [{ name: "Autauga", population: 58805 }],
  pagination: {
    hasNextPage: true,
    page: 1,
    pageSize: 50,
    totalItems: 67,
    totalPages: 2,
  },
  population: 5024279,
  populationMatch: true,
  state: "Alabama",
};

const VALIDATION_ERROR_EXAMPLE = {
  code: "VALIDATION_ERROR",
  message: "Request validation failed",
  requestId: REQUEST_ID_EXAMPLE,
};

const NOT_FOUND_EXAMPLE = {
  code: "NOT_FOUND",
  message: "State not found",
  requestId: REQUEST_ID_EXAMPLE,
};

const INTERNAL_ERROR_EXAMPLE = {
  code: "INTERNAL_ERROR",
  message: "Unexpected error",
  requestId: REQUEST_ID_EXAMPLE,
};

const UNAVAILABLE_EXAMPLE = {
  code: "SERVICE_UNAVAILABLE",
  message: "Service temporarily unavailable",
  requestId: REQUEST_ID_EXAMPLE,
};

type JsonResponse = Readonly<{
  content: Readonly<{
    "application/json": Readonly<{
      example: unknown;
      schema: ZodType;
    }>;
  }>;
  description: string;
}>;

function jsonResponse(
  description: string,
  schema: ZodType,
  example: unknown,
): JsonResponse {
  return {
    content: {
      "application/json": {
        example,
        schema,
      },
    },
    description,
  };
}

function registerHealth(
  registry: OpenAPIRegistry,
  healthStatusSchema: ZodType,
): void {
  registry.registerPath({
    method: "get",
    path: "/health",
    summary: "Process liveness",
    responses: {
      "200": jsonResponse(
        "The process is alive. This check does not use PostgreSQL.",
        healthStatusSchema,
        { status: "ok" },
      ),
    },
  });
}

function registerReadiness(
  registry: OpenAPIRegistry,
  readinessStatusSchema: ZodType,
): void {
  registry.registerPath({
    method: "get",
    path: "/ready",
    summary: "Database and state-data readiness",
    responses: {
      "200": jsonResponse(
        "PostgreSQL is reachable and required state data exists.",
        readinessStatusSchema,
        { status: "ok" },
      ),
      "503": jsonResponse(
        "PostgreSQL is unreachable or required state data is missing.",
        readinessStatusSchema,
        { reason: "database", status: "unavailable" },
      ),
    },
  });
}

function registerStates(
  registry: OpenAPIRegistry,
  stateListPageSchema: ZodType,
  errorResponseSchema: ZodType,
): void {
  registry.registerPath({
    method: "get",
    path: `${API_ROUTE_PREFIX}/states`,
    request: { query: listStatesQuerySchema },
    summary: "List states",
    responses: {
      "200": jsonResponse(
        "One page of states.",
        stateListPageSchema,
        STATE_LIST_EXAMPLE,
      ),
      "400": jsonResponse(
        "The page query is invalid.",
        errorResponseSchema,
        VALIDATION_ERROR_EXAMPLE,
      ),
      "500": jsonResponse(
        "Unexpected error.",
        errorResponseSchema,
        INTERNAL_ERROR_EXAMPLE,
      ),
      "503": jsonResponse(
        "The database is temporarily unavailable.",
        errorResponseSchema,
        UNAVAILABLE_EXAMPLE,
      ),
    },
  });
}

function registerStateDetail(
  registry: OpenAPIRegistry,
  stateDetailSchema: ZodType,
  errorResponseSchema: ZodType,
): void {
  registry.registerPath({
    method: "get",
    path: `${API_ROUTE_PREFIX}/state/{stateName}`,
    request: {
      params: stateDetailParamsSchema,
      query: stateDetailQuerySchema,
    },
    summary: "Get one state and a page of its counties",
    responses: {
      "200": jsonResponse(
        "One state, whole-state county totals, and one county page.",
        stateDetailSchema,
        STATE_DETAIL_EXAMPLE,
      ),
      "400": jsonResponse(
        "The state name or county page query is invalid.",
        errorResponseSchema,
        VALIDATION_ERROR_EXAMPLE,
      ),
      "404": jsonResponse(
        "No state matches the requested name.",
        errorResponseSchema,
        NOT_FOUND_EXAMPLE,
      ),
      "500": jsonResponse(
        "Unexpected error.",
        errorResponseSchema,
        INTERNAL_ERROR_EXAMPLE,
      ),
      "503": jsonResponse(
        "The database is temporarily unavailable.",
        errorResponseSchema,
        UNAVAILABLE_EXAMPLE,
      ),
    },
  });
}

function registerSwaggerUi(registry: OpenAPIRegistry): void {
  registry.registerPath({
    method: "get",
    path: SWAGGER_UI_PATH,
    summary: "Swagger UI",
    responses: {
      "200": {
        description: "Interactive documentation for this API.",
        content: {
          "text/html": {
            schema: z.string(),
          },
        },
      },
    },
  });
}

function registerOpenApiDocument(
  registry: OpenAPIRegistry,
  openApiDocumentSchema: ZodType,
): void {
  registry.registerPath({
    method: "get",
    path: "/docs/openapi.json",
    summary: "OpenAPI document",
    responses: {
      "200": jsonResponse(
        "The OpenAPI document generated from the runtime schemas.",
        openApiDocumentSchema,
        {
          info: { title: "U.S. States API", version: "1.0.0" },
          openapi: "3.1.0",
        },
      ),
    },
  });
}

/**
 * Builds the OpenAPI document from the Zod schemas used at runtime.
 * The document stays in memory and is not written to the repository.
 * @returns An OpenAPI 3.1 document.
 */
export function createOpenApiDocument(): ReturnType<
  OpenApiGeneratorV31["generateDocument"]
> {
  const errorResponseSchema = stateResponseSchema.error.meta({
    id: "ErrorResponse",
  });
  const stateListPageSchema = stateResponseSchema.stateListPage.meta({
    id: "StateListPage",
  });
  const stateDetailSchema = stateResponseSchema.stateDetail.meta({
    id: "StateDetail",
  });
  const healthStatusSchema = z
    .strictObject({ status: z.literal("ok") })
    .meta({ id: "HealthStatus" });
  const readinessStatusSchema = z
    .strictObject({
      reason: z.enum(["database", "state_data"]).optional(),
      status: z.enum(["ok", "unavailable"]),
    })
    .meta({ id: "ReadinessStatus" });
  const openApiDocumentSchema = z
    .object({
      info: z.object({ title: z.string(), version: z.string() }),
      openapi: z.string(),
    })
    .meta({ id: "OpenApiDocument" });
  const registry = new OpenAPIRegistry();
  registerHealth(registry, healthStatusSchema);
  registerReadiness(registry, readinessStatusSchema);
  registerStates(registry, stateListPageSchema, errorResponseSchema);
  registerStateDetail(registry, stateDetailSchema, errorResponseSchema);
  registerSwaggerUi(registry);
  registerOpenApiDocument(registry, openApiDocumentSchema);

  return new OpenApiGeneratorV31(registry.definitions).generateDocument({
    info: { title: "U.S. States API", version: "1.0.0" },
    openapi: "3.1.0",
  });
}
