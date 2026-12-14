import { describe, expect, it } from "vitest";

import { AppError } from "../../../core/errors/app-error.ts";
import { normalizeStateName } from "./normalize-state-name.service.ts";

function readAppError(action: () => void): AppError {
  try {
    action();
  } catch (error: unknown) {
    if (error instanceof AppError) {
      return error;
    }
    throw error;
  }
  throw new Error("Expected AppError");
}

describe("normalizeStateName", () => {
  it("keeps a canonical name unchanged", () => {
    expect(normalizeStateName("California")).toBe("California");
  });

  it("preserves letter case", () => {
    expect(normalizeStateName("new york")).toBe("new york");
  });

  it("replaces plus signs with spaces", () => {
    expect(normalizeStateName("New+York")).toBe("New York");
  });

  it("decodes a percent-encoded space", () => {
    expect(normalizeStateName("New%20York")).toBe("New York");
  });

  it("keeps a percent-encoded plus sign", () => {
    expect(normalizeStateName("%2B")).toBe("+");
  });

  it("trims whitespace after decoding", () => {
    expect(normalizeStateName("%20New%20York%20")).toBe("New York");
  });

  it("preserves internal spaces", () => {
    expect(normalizeStateName("New  York")).toBe("New  York");
  });

  it("rejects malformed percent-encoding", () => {
    const actual = readAppError(() => {
      normalizeStateName("%");
    });
    expect(actual.code).toBe("VALIDATION_ERROR");
    expect(actual.message).toBe("State name is invalid");
    expect(actual.statusCode).toBe(400);
  });

  it("rejects a value that is empty after trimming", () => {
    const actual = readAppError(() => {
      normalizeStateName("   ");
    });
    expect(actual.code).toBe("VALIDATION_ERROR");
    expect(actual.message).toBe("State name is invalid");
    expect(actual.statusCode).toBe(400);
  });

  it("rejects plus signs that decode to whitespace only", () => {
    const actual = readAppError(() => {
      normalizeStateName("+");
    });
    expect(actual.message).toBe("State name is invalid");
    expect(actual.statusCode).toBe(400);
  });

  it("rejects a percent-encoded space that trims to empty", () => {
    const actual = readAppError(() => {
      normalizeStateName("%20");
    });
    expect(actual.message).toBe("State name is invalid");
    expect(actual.statusCode).toBe(400);
  });
});
