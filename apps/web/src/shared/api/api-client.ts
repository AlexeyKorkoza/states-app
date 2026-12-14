import { z } from "zod";

import { parseWebEnvironment } from "../config/environment";
import { ApiError } from "./api-error";

const INVALID_JSON_MESSAGE = "API response was not JSON";
const UNEXPECTED_RESPONSE_MESSAGE = "Unexpected API response";

const apiErrorBodySchema = z.object({
  code: z.enum([
    "INTERNAL_ERROR",
    "NOT_FOUND",
    "SERVICE_UNAVAILABLE",
    "VALIDATION_ERROR",
  ]),
  message: z.string(),
  requestId: z.string(),
});

type RequestJsonInput = Readonly<{
  path: string;
  signal?: AbortSignal;
}>;

function readApiBaseUrlSource(): Readonly<{ VITE_API_BASE_URL?: string }> {
  const apiBaseUrl = import.meta.env.VITE_API_BASE_URL;
  if (apiBaseUrl === undefined) {
    return {};
  }
  return { VITE_API_BASE_URL: apiBaseUrl };
}

function resolveRequestUrl(baseUrl: URL, path: string): URL {
  const baseHref = baseUrl.href.endsWith("/")
    ? baseUrl.href
    : `${baseUrl.href}/`;
  return new URL(path, baseHref);
}

function createRequestInit(signal: AbortSignal | undefined): RequestInit {
  const init: RequestInit = {
    headers: { Accept: "application/json" },
    method: "GET",
  };
  if (signal !== undefined) {
    init.signal = signal;
  }
  return init;
}

async function readJsonBody(response: Response): Promise<unknown> {
  const text = await response.text();
  try {
    return JSON.parse(text) as unknown;
  } catch {
    throw new Error(INVALID_JSON_MESSAGE);
  }
}

function readApiError(status: number, body: unknown): ApiError | undefined {
  const parsed = apiErrorBodySchema.safeParse(body);
  if (!parsed.success) {
    return undefined;
  }
  return new ApiError({
    code: parsed.data.code,
    message: parsed.data.message,
    requestId: parsed.data.requestId,
    status,
  });
}

/**
 * Loads a JSON response from the configured API. Successful bodies are returned unchecked.
 * @param input - Relative path resolved against the API base URL, and an optional abort signal.
 * @returns The parsed JSON body.
 */
export async function requestJson(input: RequestJsonInput): Promise<unknown> {
  const environment = parseWebEnvironment(readApiBaseUrlSource());
  const response = await fetch(
    resolveRequestUrl(environment.apiBaseUrl, input.path),
    createRequestInit(input.signal),
  );
  const body = await readJsonBody(response);
  if (response.ok) {
    return body;
  }
  const apiError = readApiError(response.status, body);
  if (apiError !== undefined) {
    throw apiError;
  }
  throw new Error(UNEXPECTED_RESPONSE_MESSAGE);
}
