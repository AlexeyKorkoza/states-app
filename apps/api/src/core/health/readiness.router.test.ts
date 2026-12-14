import type { Server } from "node:http";

import express, { type Express } from "express";
import { describe, expect, it } from "vitest";

import { createReadinessRouter } from "./readiness.router.ts";
import type { ReadinessProbe } from "./readiness-probe.ts";

const DATABASE_FAILURE = "password=secret connection refused";

type ReadinessBody = Readonly<{
  reason?: string;
  status: string;
}>;

function createProbe(
  result: "ready" | "database" | "state-data" | "throw",
): ReadinessProbe {
  return {
    checkReadiness() {
      if (result === "throw") {
        return Promise.reject(new Error(DATABASE_FAILURE));
      }
      if (result === "ready") {
        return Promise.resolve({
          hasRequiredStateData: true,
          isDatabaseReachable: true,
        });
      }
      if (result === "database") {
        return Promise.resolve({
          hasRequiredStateData: false,
          isDatabaseReachable: false,
        });
      }
      return Promise.resolve({
        hasRequiredStateData: false,
        isDatabaseReachable: true,
      });
    },
  };
}

function createReadinessApp(probe: ReadinessProbe): Express {
  const app = express();
  app.use(createReadinessRouter(probe));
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

async function requestReady(probe: ReadinessProbe): Promise<{
  body: unknown;
  status: number;
}> {
  const app = createReadinessApp(probe);
  const server = await listen(app);
  const address = server.address();
  if (address === null || typeof address === "string") {
    throw new Error("Expected a TCP address");
  }
  try {
    const response = await fetch(`http://127.0.0.1:${address.port}/ready`);
    const body: unknown = await response.json();
    return { body, status: response.status };
  } finally {
    await closeServer(server);
  }
}

function readBody(body: unknown): ReadinessBody {
  if (typeof body !== "object" || body === null || !("status" in body)) {
    throw new Error("Expected a readiness body");
  }
  if (typeof body.status !== "string") {
    throw new Error("Expected a readiness status");
  }
  const reason = "reason" in body ? body.reason : undefined;
  if (reason !== undefined && typeof reason !== "string") {
    throw new Error("Expected a readiness reason");
  }
  return reason === undefined
    ? { status: body.status }
    : { reason, status: body.status };
}

describe("createReadinessRouter", () => {
  it("is ready only when PostgreSQL and required state data are available", async () => {
    const actual = await requestReady(createProbe("ready"));
    expect(actual.status).toBe(200);
    expect(readBody(actual.body)).toEqual({ status: "ok" });
    expect(JSON.stringify(actual.body)).not.toContain(DATABASE_FAILURE);
  });

  it("is not ready when PostgreSQL is unreachable", async () => {
    const actual = await requestReady(createProbe("database"));
    expect(actual.status).toBe(503);
    expect(readBody(actual.body)).toEqual({
      reason: "database",
      status: "unavailable",
    });
    expect(JSON.stringify(actual.body)).not.toContain(DATABASE_FAILURE);
  });

  it("is not ready when required state data is missing", async () => {
    const actual = await requestReady(createProbe("state-data"));
    expect(actual.status).toBe(503);
    expect(readBody(actual.body)).toEqual({
      reason: "state_data",
      status: "unavailable",
    });
  });

  it("is not ready when the readiness dependency fails", async () => {
    const actual = await requestReady(createProbe("throw"));
    expect(actual.status).toBe(503);
    expect(readBody(actual.body)).toEqual({
      reason: "database",
      status: "unavailable",
    });
    expect(JSON.stringify(actual.body)).not.toContain(DATABASE_FAILURE);
    expect(actual.body).not.toHaveProperty("stack");
  });
});
