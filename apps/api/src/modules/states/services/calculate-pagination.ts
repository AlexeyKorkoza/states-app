import { AppError } from "../../../core/errors/app-error.js";
import type { PaginationInput } from "../models/pagination-input.js";
import type { PaginationMetadata } from "../models/pagination-metadata.js";

const DEFAULT_PAGE = 1;
const MAXIMUM_PAGE_SIZE = 100;

function isPositiveSafeInteger(value: number): boolean {
  return Number.isSafeInteger(value) && value >= 1;
}

function isNonNegativeSafeInteger(value: number): boolean {
  return Number.isSafeInteger(value) && value >= 0;
}

function throwValidationError(message: string): never {
  throw new AppError({
    code: "VALIDATION_ERROR",
    message,
    statusCode: 400,
  });
}

function throwUnexpectedError(): never {
  throw new AppError({
    code: "INTERNAL_ERROR",
    message: "Unexpected error",
    statusCode: 500,
  });
}

function resolvePage(page: number | undefined): number {
  const resolvedPage = page ?? DEFAULT_PAGE;
  if (!isPositiveSafeInteger(resolvedPage)) {
    throwValidationError("Page is invalid");
  }
  return resolvedPage;
}

function resolvePageSize(
  pageSize: number | undefined,
  defaultPageSize: number,
): number {
  const resolvedPageSize = pageSize ?? defaultPageSize;
  if (
    !isPositiveSafeInteger(resolvedPageSize) ||
    resolvedPageSize > MAXIMUM_PAGE_SIZE
  ) {
    throwValidationError("Page size is invalid");
  }
  return resolvedPageSize;
}

function resolveTotalPages(totalItems: number, pageSize: number): number {
  if (totalItems === 0) {
    return 0;
  }
  return Math.ceil(totalItems / pageSize);
}

/**
 * Calculates pagination metadata from a page request and a known total.
 * @param input - Requested page, page size, default page size, and total items.
 * @returns Page metadata including next and previous flags.
 */
export function calculatePagination(
  input: PaginationInput,
): PaginationMetadata {
  const page = resolvePage(input.page);
  const pageSize = resolvePageSize(input.pageSize, input.defaultPageSize);
  if (!isNonNegativeSafeInteger(input.totalItems)) {
    throwUnexpectedError();
  }
  const totalPages = resolveTotalPages(input.totalItems, pageSize);
  return {
    hasNextPage: page < totalPages,
    hasPreviousPage: page > 1 && totalPages > 0,
    page,
    pageSize,
    totalItems: input.totalItems,
    totalPages,
  };
}
