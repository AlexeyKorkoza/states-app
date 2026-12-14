const MILLISECONDS_PER_MINUTE = 60_000;
const RATE_LIMIT_WINDOW_MINUTES = 15;

export const API_ROUTE_PREFIX = "/api";
export const JSON_BODY_LIMIT = "100kb";
export const NOT_FOUND_MESSAGE = "Resource not found";
export const RATE_LIMIT_MAX_REQUESTS = 100;
export const RATE_LIMIT_WINDOW_MS =
  RATE_LIMIT_WINDOW_MINUTES * MILLISECONDS_PER_MINUTE;
export const REQUEST_ID_HEADER = "x-request-id";
