import { describe, expect, it } from "vitest";

import { AppError } from "../../../core/errors/app-error.ts";
import { calculatePagination } from "./calculate-pagination.service.ts";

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

describe("calculatePagination", () => {
  it("uses page 1 and default page size 20 when they are omitted", () => {
    const actual = calculatePagination({
      defaultPageSize: 20,
      totalItems: 45,
    });
    expect(actual).toEqual({
      hasNextPage: true,
      hasPreviousPage: false,
      page: 1,
      pageSize: 20,
      totalItems: 45,
      totalPages: 3,
    });
  });

  it("uses default page size 50 when that default is supplied", () => {
    const actual = calculatePagination({
      defaultPageSize: 50,
      totalItems: 120,
    });
    expect(actual).toEqual({
      hasNextPage: true,
      hasPreviousPage: false,
      page: 1,
      pageSize: 50,
      totalItems: 120,
      totalPages: 3,
    });
  });

  it("accepts the maximum page size of 100", () => {
    const actual = calculatePagination({
      defaultPageSize: 20,
      page: 2,
      pageSize: 100,
      totalItems: 250,
    });
    expect(actual).toEqual({
      hasNextPage: true,
      hasPreviousPage: true,
      page: 2,
      pageSize: 100,
      totalItems: 250,
      totalPages: 3,
    });
  });

  it("rejects a page size above 100", () => {
    const actual = readAppError(() => {
      calculatePagination({
        defaultPageSize: 20,
        pageSize: 101,
        totalItems: 10,
      });
    });
    expect(actual.code).toBe("VALIDATION_ERROR");
    expect(actual.message).toBe("Page size is invalid");
    expect(actual.statusCode).toBe(400);
  });

  it("rejects a page size below 1", () => {
    const actual = readAppError(() => {
      calculatePagination({
        defaultPageSize: 20,
        pageSize: 0,
        totalItems: 10,
      });
    });
    expect(actual.code).toBe("VALIDATION_ERROR");
    expect(actual.message).toBe("Page size is invalid");
    expect(actual.statusCode).toBe(400);
  });

  it("rejects a non-integer page size", () => {
    const actual = readAppError(() => {
      calculatePagination({
        defaultPageSize: 20,
        pageSize: 1.5,
        totalItems: 10,
      });
    });
    expect(actual.code).toBe("VALIDATION_ERROR");
    expect(actual.message).toBe("Page size is invalid");
    expect(actual.statusCode).toBe(400);
  });

  it("rejects a resolved default page size above 100", () => {
    const actual = readAppError(() => {
      calculatePagination({
        defaultPageSize: 101,
        totalItems: 10,
      });
    });
    expect(actual.message).toBe("Page size is invalid");
    expect(actual.statusCode).toBe(400);
  });

  it("rejects a page below 1", () => {
    const actual = readAppError(() => {
      calculatePagination({
        defaultPageSize: 20,
        page: 0,
        totalItems: 10,
      });
    });
    expect(actual.code).toBe("VALIDATION_ERROR");
    expect(actual.message).toBe("Page is invalid");
    expect(actual.statusCode).toBe(400);
  });

  it("rejects a non-integer page", () => {
    const actual = readAppError(() => {
      calculatePagination({
        defaultPageSize: 20,
        page: 1.5,
        totalItems: 10,
      });
    });
    expect(actual.code).toBe("VALIDATION_ERROR");
    expect(actual.message).toBe("Page is invalid");
    expect(actual.statusCode).toBe(400);
  });

  it("rejects an unsafe page", () => {
    const actual = readAppError(() => {
      calculatePagination({
        defaultPageSize: 20,
        page: Number.MAX_SAFE_INTEGER + 1,
        totalItems: 10,
      });
    });
    expect(actual.message).toBe("Page is invalid");
    expect(actual.statusCode).toBe(400);
  });

  it("reports an empty result as zero pages without next or previous", () => {
    const actual = calculatePagination({
      defaultPageSize: 20,
      totalItems: 0,
    });
    expect(actual).toEqual({
      hasNextPage: false,
      hasPreviousPage: false,
      page: 1,
      pageSize: 20,
      totalItems: 0,
      totalPages: 0,
    });
  });

  it("keeps an out-of-range page and clears the next flag", () => {
    const actual = calculatePagination({
      defaultPageSize: 20,
      page: 5,
      pageSize: 20,
      totalItems: 25,
    });
    expect(actual).toEqual({
      hasNextPage: false,
      hasPreviousPage: true,
      page: 5,
      pageSize: 20,
      totalItems: 25,
      totalPages: 2,
    });
  });

  it("does not report a previous page when the total is empty", () => {
    const actual = calculatePagination({
      defaultPageSize: 20,
      page: 2,
      totalItems: 0,
    });
    expect(actual.totalPages).toBe(0);
    expect(actual.hasNextPage).toBe(false);
    expect(actual.hasPreviousPage).toBe(false);
  });

  it("rounds the page count up from a partial last page", () => {
    const actual = calculatePagination({
      defaultPageSize: 20,
      pageSize: 20,
      totalItems: 21,
    });
    expect(actual.totalPages).toBe(2);
    expect(actual.hasNextPage).toBe(true);
    expect(actual.hasPreviousPage).toBe(false);
  });

  it("uses one page when the total fills the page exactly", () => {
    const actual = calculatePagination({
      defaultPageSize: 20,
      pageSize: 20,
      totalItems: 20,
    });
    expect(actual.totalPages).toBe(1);
    expect(actual.hasNextPage).toBe(false);
    expect(actual.hasPreviousPage).toBe(false);
  });

  it("sets next and previous flags for a middle page", () => {
    const actual = calculatePagination({
      defaultPageSize: 20,
      page: 2,
      pageSize: 10,
      totalItems: 30,
    });
    expect(actual.totalPages).toBe(3);
    expect(actual.hasNextPage).toBe(true);
    expect(actual.hasPreviousPage).toBe(true);
  });

  it("clears the next flag on the last page", () => {
    const actual = calculatePagination({
      defaultPageSize: 20,
      page: 3,
      pageSize: 10,
      totalItems: 30,
    });
    expect(actual.hasNextPage).toBe(false);
    expect(actual.hasPreviousPage).toBe(true);
  });

  it("rejects a negative total", () => {
    const actual = readAppError(() => {
      calculatePagination({
        defaultPageSize: 20,
        totalItems: -1,
      });
    });
    expect(actual.code).toBe("INTERNAL_ERROR");
    expect(actual.message).toBe("Unexpected error");
    expect(actual.statusCode).toBe(500);
  });

  it("rejects a non-integer total", () => {
    const actual = readAppError(() => {
      calculatePagination({
        defaultPageSize: 20,
        totalItems: 1.5,
      });
    });
    expect(actual.code).toBe("INTERNAL_ERROR");
    expect(actual.message).toBe("Unexpected error");
    expect(actual.statusCode).toBe(500);
  });
});
