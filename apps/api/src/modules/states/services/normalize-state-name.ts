import { AppError } from "../../../core/errors/app-error.js";

const INVALID_STATE_NAME = "State name is invalid";

function throwInvalidStateName(): never {
  throw new AppError({
    code: "VALIDATION_ERROR",
    message: INVALID_STATE_NAME,
    statusCode: 400,
  });
}

function decodePathValue(pathValue: string): string {
  const withSpaces = pathValue.replaceAll("+", " ");
  try {
    return decodeURIComponent(withSpaces);
  } catch {
    throwInvalidStateName();
  }
}

/**
 * Normalizes a state name taken from a URL path segment.
 * Plus signs become spaces before percent-decoding, then surrounding whitespace is removed.
 * @param pathValue - Raw path value, including plus signs or percent-encoding.
 * @returns The trimmed decoded name.
 */
export function normalizeStateName(pathValue: string): string {
  const normalized = decodePathValue(pathValue).trim();
  if (normalized.length === 0) {
    throwInvalidStateName();
  }
  return normalized;
}
