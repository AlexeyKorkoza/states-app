import { randomUUID } from "node:crypto";

import type { ErrorRequestHandler, Request, Response } from "express";
import { ZodError } from "zod";

import { REQUEST_ID_HEADER } from "../constants/constants.js";
import { AppError } from "./app-error.js";

const UNEXPECTED_ERROR_MESSAGE = "Unexpected error";
const VALIDATION_ERROR_MESSAGE = "Request validation failed";

type ErrorEnvelope = Readonly<{
  code: AppError["code"];
  message: string;
  statusCode: number;
}>;

type HeaderValue = number | string | string[] | undefined;

function readNonEmptyHeader(value: HeaderValue): string | undefined {
  if (typeof value !== "string") {
    return undefined;
  }
  const trimmed = value.trim();
  if (trimmed.length === 0) {
    return undefined;
  }
  return trimmed;
}

function resolveRequestId(request: Request, response: Response): string {
  const responseRequestId = readNonEmptyHeader(
    response.getHeader(REQUEST_ID_HEADER),
  );
  if (responseRequestId !== undefined) {
    return responseRequestId;
  }
  const incomingRequestId = readNonEmptyHeader(
    request.header(REQUEST_ID_HEADER),
  );
  if (incomingRequestId !== undefined) {
    return incomingRequestId;
  }
  return randomUUID();
}

function mapError(error: unknown): ErrorEnvelope {
  if (error instanceof AppError) {
    return {
      code: error.code,
      message: error.message,
      statusCode: error.statusCode,
    };
  }
  if (error instanceof ZodError) {
    return {
      code: "VALIDATION_ERROR",
      message: VALIDATION_ERROR_MESSAGE,
      statusCode: 400,
    };
  }
  return {
    code: "INTERNAL_ERROR",
    message: UNEXPECTED_ERROR_MESSAGE,
    statusCode: 500,
  };
}

/**
 * Creates the final Express error middleware.
 * @returns Middleware that writes the stable JSON error envelope.
 */
export function createErrorHandler(): ErrorRequestHandler {
  return (error: unknown, request, response, next): void => {
    if (response.headersSent) {
      next(error);
      return;
    }
    const requestId = resolveRequestId(request, response);
    const envelope = mapError(error);
    response.setHeader(REQUEST_ID_HEADER, requestId);
    response.status(envelope.statusCode).json({
      code: envelope.code,
      message: envelope.message,
      requestId,
    });
  };
}
