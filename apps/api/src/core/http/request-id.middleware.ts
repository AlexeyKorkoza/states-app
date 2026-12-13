import { randomUUID } from "node:crypto";

import type { RequestHandler } from "express";

import { REQUEST_ID_HEADER } from "../constants/constants.js";

function readIncomingRequestId(value: string | undefined): string | undefined {
  if (value === undefined) {
    return undefined;
  }
  const requestId = value.trim();
  if (requestId.length === 0) {
    return undefined;
  }
  return requestId;
}

/**
 * Assigns a request id from a non-empty incoming header or a generated UUID.
 * @returns Middleware that echoes `x-request-id` on the response.
 */
export function createRequestIdMiddleware(): RequestHandler {
  return (request, response, next) => {
    const requestId =
      readIncomingRequestId(request.header(REQUEST_ID_HEADER)) ?? randomUUID();
    response.setHeader(REQUEST_ID_HEADER, requestId);
    next();
  };
}
