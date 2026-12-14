import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";

import { server } from "../test/test-server";
import { requestJson } from "./api-client";
import { ApiError } from "./api-error";

const STATES_URL = "http://localhost:3000/api/states";

async function captureError(pending: Promise<unknown>): Promise<unknown> {
  try {
    await pending;
  } catch (error) {
    return error;
  }
  throw new Error("Expected requestJson to throw");
}

describe("requestJson", () => {
  it("returns a JSON object from a successful GET resolved against the API base URL", async () => {
    server.use(
      http.get(STATES_URL, ({ request }) => {
        return HttpResponse.json({
          method: request.method,
          url: request.url,
        });
      }),
    );

    const actual = await requestJson({ path: "states?page=1" });

    expect(actual).toEqual({
      method: "GET",
      url: "http://localhost:3000/api/states?page=1",
    });
  });

  it.each([
    ["array", [1, "two"]],
    ["string", "ok"],
    ["number", 7],
    ["null", null],
  ])(
    "returns a JSON %s success body without schema validation",
    async (_label, body) => {
      server.use(
        http.get(STATES_URL, () => {
          return HttpResponse.json(body);
        }),
      );

      await expect(requestJson({ path: "states" })).resolves.toEqual(body);
    },
  );

  it("returns a successful JSON body that looks like an error envelope", async () => {
    const body = {
      code: "NOT_FOUND",
      message: "State not found",
      requestId: "req-200",
    };
    server.use(
      http.get(STATES_URL, () => {
        return HttpResponse.json(body);
      }),
    );

    await expect(requestJson({ path: "states" })).resolves.toEqual(body);
  });

  it("throws a transport error when the response body is not JSON", async () => {
    server.use(
      http.get(STATES_URL, () => {
        return new HttpResponse("not-json", {
          headers: { "Content-Type": "text/plain" },
          status: 502,
        });
      }),
    );

    const error = await captureError(requestJson({ path: "states" }));

    expect(error).toBeInstanceOf(Error);
    expect(error).not.toBeInstanceOf(ApiError);
  });

  it.each([
    ["VALIDATION_ERROR", 400, "Request validation failed", "req-400"],
    ["NOT_FOUND", 404, "State not found", "req-404"],
    ["SERVICE_UNAVAILABLE", 503, "Service temporarily unavailable", "req-503"],
    ["INTERNAL_ERROR", 500, "Unexpected error", "req-500"],
  ] as const)(
    "throws ApiError for %s responses",
    async (code, status, message, requestId) => {
      server.use(
        http.get(STATES_URL, () => {
          return HttpResponse.json({ code, message, requestId }, { status });
        }),
      );

      const error = await captureError(requestJson({ path: "states" }));

      expect(error).toBeInstanceOf(ApiError);
      expect(error).toMatchObject({ code, message, requestId, status });
    },
  );

  it("throws a transport error when a non-2xx JSON body is not the error envelope", async () => {
    server.use(
      http.get(STATES_URL, () => {
        return HttpResponse.json({ error: "nope" }, { status: 500 });
      }),
    );

    const error = await captureError(requestJson({ path: "states" }));

    expect(error).toBeInstanceOf(Error);
    expect(error).not.toBeInstanceOf(ApiError);
  });

  it("rejects an aborted request with the abort error", async () => {
    server.use(
      http.get(STATES_URL, () => {
        return HttpResponse.json({ ok: true });
      }),
    );
    const controller = new AbortController();
    controller.abort();

    const error = await captureError(
      requestJson({ path: "states", signal: controller.signal }),
    );

    expect(error).toBeInstanceOf(Error);
    expect(error).not.toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ name: "AbortError" });
  });
});
