import { afterEach, describe, expect, it, vi } from "vitest";

import { requestJson } from "./api-client";
import { ApiError } from "./api-error";

const STATES_URL = "http://localhost:3000/api/states";

type FetchResponseInput = Readonly<{
  body: string;
  status?: number;
}>;

function createFetchResponse(input: FetchResponseInput): Response {
  return {
    ok: (input.status ?? 200) >= 200 && (input.status ?? 200) < 300,
    status: input.status ?? 200,
    text: async (): Promise<string> => {
      return input.body;
    },
  } as Response;
}

async function captureError(pending: Promise<unknown>): Promise<unknown> {
  try {
    await pending;
  } catch (error) {
    return error;
  }
  throw new Error("Expected requestJson to throw");
}

describe("requestJson", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("returns a JSON object from a successful GET resolved against the API base URL", async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);

      return createFetchResponse({
        body: JSON.stringify({ method: "GET", url }),
      });
    });
    vi.stubGlobal("fetch", fetchMock);

    const actual = await requestJson({ path: "states?page=1" });

    expect(actual).toEqual({
      method: "GET",
      url: `${STATES_URL}?page=1`,
    });
    expect(fetchMock).toHaveBeenCalledWith(
      new URL(`${STATES_URL}?page=1`),
      expect.objectContaining({ method: "GET" }),
    );
  });

  it.each([
    ["array", [1, "two"]],
    ["string", "ok"],
    ["number", 7],
    ["null", null],
  ])(
    "returns a JSON %s success body without schema validation",
    async (_label, body) => {
      vi.stubGlobal(
        "fetch",
        vi.fn(async () => {
          return createFetchResponse({ body: JSON.stringify(body) });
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
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        return createFetchResponse({ body: JSON.stringify(body) });
      }),
    );

    await expect(requestJson({ path: "states" })).resolves.toEqual(body);
  });

  it("throws a transport error when the response body is not JSON", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        return createFetchResponse({ body: "not-json", status: 502 });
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
      vi.stubGlobal(
        "fetch",
        vi.fn(async () => {
          return createFetchResponse({
            body: JSON.stringify({ code, message, requestId }),
            status,
          });
        }),
      );

      const error = await captureError(requestJson({ path: "states" }));

      expect(error).toBeInstanceOf(ApiError);
      expect(error).toMatchObject({ code, message, requestId, status });
    },
  );

  it("throws a transport error when a non-2xx JSON body is not the error envelope", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        return createFetchResponse({
          body: JSON.stringify({ error: "nope" }),
          status: 500,
        });
      }),
    );

    const error = await captureError(requestJson({ path: "states" }));

    expect(error).toBeInstanceOf(Error);
    expect(error).not.toBeInstanceOf(ApiError);
  });

  it("rejects an aborted request with the abort error", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (_input: RequestInfo | URL, init?: RequestInit) => {
        if (init?.signal?.aborted === true) {
          const abortError = new Error("The operation was aborted.");
          abortError.name = "AbortError";
          throw abortError;
        }

        return createFetchResponse({ body: JSON.stringify({ ok: true }) });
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
