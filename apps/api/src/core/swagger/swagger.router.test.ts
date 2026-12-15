import type { Server } from "node:http";

import express, { type Express } from "express";
import { describe, expect, it } from "vitest";

import { createOpenApiDocument } from "./openapi-document.ts";
import { createSwaggerRouter } from "./swagger.router.ts";

function createSwaggerApp(): Express {
  const app = express();
  app.use(createSwaggerRouter(createOpenApiDocument()));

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

async function requestText(path: string): Promise<{
  body: string;
  status: number;
}> {
  const app = createSwaggerApp();
  const server = await listen(app);
  const address = server.address();
  if (address === null || typeof address === "string") {
    throw new Error("Expected a TCP address");
  }
  try {
    const response = await fetch(`http://127.0.0.1:${address.port}${path}`);
    const body = await response.text();

    return { body, status: response.status };
  } finally {
    await closeServer(server);
  }
}

describe("createSwaggerRouter", () => {
  it("opens Swagger UI at /api/swagger", async () => {
    const actual = await requestText("/api/swagger/");
    expect(actual.status).toBe(200);
    expect(actual.body).toContain("Swagger UI");
  });

  it("serves the OpenAPI document", async () => {
    const actual = await requestText("/docs/openapi.json");
    expect(actual.status).toBe(200);
    expect(actual.body).toContain('"/api/swagger"');
    expect(actual.body).toContain('"/api/states"');
  });
});
