import type { Server } from "node:http";

import express, { type Express } from "express";
import { describe, expect, it } from "vitest";
import { z, ZodError } from "zod";

import { AppError } from "./app-error.ts";
import { createErrorHandler } from "./error-handler.ts";

const REQUEST_ID_HEADER = "x-request-id";
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const LEAKED_ZOD_TEXT = "Invalid input: expected string, received number";
const LEAKED_UNEXPECTED_TEXT = "SELECT password FROM users";

type ErrorResponse = Readonly<{
  body: unknown;
  requestIdHeader: string | null;
  status: number;
}>;

function createZodError(): ZodError {
  const parsed = z.object({ name: z.string() }).safeParse({ name: 12 });
  if (parsed.success) {
    throw new Error("Expected Zod validation to fail");
  }
  return parsed.error;
}

function createFailingApp(): Express {
  const zodError = createZodError();
  const app = express();
  app.get("/validation-error", (_request, _response, next) => {
    next(
      new AppError({
        code: "VALIDATION_ERROR",
        message: "Name is invalid",
        statusCode: 400,
      }),
    );
  });
  app.get("/not-found", (_request, _response, next) => {
    next(
      new AppError({
        code: "NOT_FOUND",
        message: "Resource not found",
        statusCode: 404,
      }),
    );
  });
  app.get("/unavailable", (_request, _response, next) => {
    next(
      new AppError({
        code: "SERVICE_UNAVAILABLE",
        message: "Service temporarily unavailable",
        statusCode: 503,
      }),
    );
  });
  app.get("/zod", (_request, _response, next) => {
    next(zodError);
  });
  app.get("/unexpected", (_request, _response, next) => {
    next(new Error(LEAKED_UNEXPECTED_TEXT));
  });
  app.get("/database-down", (_request, _response, next) => {
    const error = new Error(`connect ECONNREFUSED ${LEAKED_UNEXPECTED_TEXT}`);
    error.name = "CannotExecuteNotConnectedError";
    next(error);
  });
  app.get("/query-bug", (_request, _response, next) => {
    const error = new Error(LEAKED_UNEXPECTED_TEXT);
    Object.assign(error, { code: "42601" });
    next(error);
  });
  app.use(createErrorHandler());
  return app;
}

function listen(app: Express): Promise<Server> {
  return new Promise((resolve) => {
    const server = app.listen(0, "127.0.0.1", () => {
      resolve(server);
    });
  });
}

function closeServer(server: Server): Promise<void> {
  return new Promise((resolve, reject) => {
    server.close((error) => {
      if (error) {
        reject(error);
        return;
      }
      resolve();
    });
  });
}

async function withServer(
  run: (baseUrl: string) => Promise<void>,
): Promise<void> {
  const app = createFailingApp();
  const server = await listen(app);
  const address = server.address();
  if (address === null || typeof address === "string") {
    throw new Error("Expected a TCP address");
  }
  try {
    await run(`http://127.0.0.1:${address.port}`);
  } finally {
    await closeServer(server);
  }
}

async function requestError(
  baseUrl: string,
  path: string,
  headers?: Readonly<Record<string, string>>,
): Promise<ErrorResponse> {
  const response =
    headers === undefined
      ? await fetch(`${baseUrl}${path}`)
      : await fetch(`${baseUrl}${path}`, { headers });
  const body: unknown = await response.json();
  return {
    body,
    requestIdHeader: response.headers.get(REQUEST_ID_HEADER),
    status: response.status,
  };
}

function readRequestId(body: unknown): string {
  if (typeof body !== "object" || body === null || !("requestId" in body)) {
    throw new Error("Expected a request id");
  }
  if (typeof body.requestId !== "string") {
    throw new Error("Expected a request id");
  }
  return body.requestId;
}

function expectSafeEnvelope(
  actual: ErrorResponse,
  expected: Readonly<{
    code: string;
    message: string;
    requestId: string;
    status: number;
  }>,
): void {
  expect(actual.status).toBe(expected.status);
  expect(actual.body).toEqual({
    code: expected.code,
    message: expected.message,
    requestId: expected.requestId,
  });
  expect(actual.body).not.toHaveProperty("stack");
  expect(actual.requestIdHeader).toBe(expected.requestId);
  expect(JSON.stringify(actual.body)).not.toContain(LEAKED_ZOD_TEXT);
  expect(JSON.stringify(actual.body)).not.toContain(LEAKED_UNEXPECTED_TEXT);
}

describe("createErrorHandler", () => {
  it("returns a validation envelope for application validation errors", async () => {
    await withServer(async (baseUrl) => {
      const actual = await requestError(baseUrl, "/validation-error", {
        [REQUEST_ID_HEADER]: "request-123",
      });
      expectSafeEnvelope(actual, {
        code: "VALIDATION_ERROR",
        message: "Name is invalid",
        requestId: "request-123",
        status: 400,
      });
    });
  });

  it("returns a not-found envelope", async () => {
    await withServer(async (baseUrl) => {
      const actual = await requestError(baseUrl, "/not-found", {
        [REQUEST_ID_HEADER]: "request-404",
      });
      expectSafeEnvelope(actual, {
        code: "NOT_FOUND",
        message: "Resource not found",
        requestId: "request-404",
        status: 404,
      });
    });
  });

  it("returns a service-unavailable envelope", async () => {
    await withServer(async (baseUrl) => {
      const actual = await requestError(baseUrl, "/unavailable", {
        [REQUEST_ID_HEADER]: "request-503",
      });
      expectSafeEnvelope(actual, {
        code: "SERVICE_UNAVAILABLE",
        message: "Service temporarily unavailable",
        requestId: "request-503",
        status: 503,
      });
    });
  });

  it("hides Zod issue text behind a validation envelope", async () => {
    await withServer(async (baseUrl) => {
      const actual = await requestError(baseUrl, "/zod", {
        [REQUEST_ID_HEADER]: "request-zod",
      });
      expectSafeEnvelope(actual, {
        code: "VALIDATION_ERROR",
        message: "Request validation failed",
        requestId: "request-zod",
        status: 400,
      });
    });
  });

  it("maps a disconnected database to service unavailable", async () => {
    await withServer(async (baseUrl) => {
      const actual = await requestError(baseUrl, "/database-down", {
        [REQUEST_ID_HEADER]: "request-503",
      });
      expectSafeEnvelope(actual, {
        code: "SERVICE_UNAVAILABLE",
        message: "Service temporarily unavailable",
        requestId: "request-503",
        status: 503,
      });
    });
  });

  it("keeps ordinary query failures as unexpected errors", async () => {
    await withServer(async (baseUrl) => {
      const actual = await requestError(baseUrl, "/query-bug", {
        [REQUEST_ID_HEADER]: "request-42601",
      });
      expectSafeEnvelope(actual, {
        code: "INTERNAL_ERROR",
        message: "Unexpected error",
        requestId: "request-42601",
        status: 500,
      });
    });
  });

  it("hides unexpected errors and stack traces", async () => {
    await withServer(async (baseUrl) => {
      const actual = await requestError(baseUrl, "/unexpected", {
        [REQUEST_ID_HEADER]: "request-500",
      });
      expectSafeEnvelope(actual, {
        code: "INTERNAL_ERROR",
        message: "Unexpected error",
        requestId: "request-500",
        status: 500,
      });
    });
  });

  it("generates a request id when the header is missing or blank", async () => {
    await withServer(async (baseUrl) => {
      const missing = await requestError(baseUrl, "/unexpected");
      const blank = await requestError(baseUrl, "/unexpected", {
        [REQUEST_ID_HEADER]: "   ",
      });
      expect(missing.status).toBe(500);
      expect(blank.status).toBe(500);
      expect(missing.body).toEqual({
        code: "INTERNAL_ERROR",
        message: "Unexpected error",
        requestId: expect.stringMatching(UUID_PATTERN),
      });
      expect(blank.body).toEqual({
        code: "INTERNAL_ERROR",
        message: "Unexpected error",
        requestId: expect.stringMatching(UUID_PATTERN),
      });
      expect(missing.requestIdHeader).toMatch(UUID_PATTERN);
      expect(blank.requestIdHeader).toMatch(UUID_PATTERN);
      expect(missing.body).not.toHaveProperty("stack");
      expect(blank.body).not.toHaveProperty("stack");
      expect(readRequestId(missing.body)).toBe(missing.requestIdHeader);
      expect(readRequestId(blank.body)).toBe(blank.requestIdHeader);
    });
  });
});
