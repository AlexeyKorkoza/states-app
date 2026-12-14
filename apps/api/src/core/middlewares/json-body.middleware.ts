import express, { type RequestHandler } from "express";

import { JSON_BODY_LIMIT } from "../constants/constants.ts";

/**
 * Creates JSON body parsing middleware with the platform size limit.
 * @returns Express middleware.
 */
export function createJsonBodyMiddleware(): RequestHandler {
  return express.json({ limit: JSON_BODY_LIMIT });
}
