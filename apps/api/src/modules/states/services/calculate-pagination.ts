import { AppError } from "../../../core/errors/app-error.ts";
import type { PaginationInput } from "../models/pagination-input.ts";
import type { PaginationMetadata } from "../models/pagination-metadata.ts";

const DEFAULT_PAGE = 1;
const MAXIMUM_PAGE_SIZE = 100;

/**
 * Calculates pagination metadata from a page request and a known total.
 * @param input - Requested page, page size, default page size, and total items.
 * @returns Page metadata including next and previous flags.
 */
export function calculatePagination(
  input: PaginationInput,
): PaginationMetadata {
  const page = input.page ?? DEFAULT_PAGE;
  const pageSize = input.pageSize ?? input.defaultPageSize;
  if (!Number.isSafeInteger(page) || page < 1) {
    throw new AppError({
      code: "VALIDATION_ERROR",
      message: "Page is invalid",
      statusCode: 400,
    });
  }

  if (
    !Number.isSafeInteger(pageSize) ||
    pageSize < 1 ||
    pageSize > MAXIMUM_PAGE_SIZE
  ) {
    throw new AppError({
      code: "VALIDATION_ERROR",
      message: "Page size is invalid",
      statusCode: 400,
    });
  }

  if (!Number.isSafeInteger(input.totalItems) || input.totalItems < 0) {
    throw new AppError({
      code: "INTERNAL_ERROR",
      message: "Unexpected error",
      statusCode: 500,
    });
  }
  const totalPages =
    input.totalItems === 0 ? 0 : Math.ceil(input.totalItems / pageSize);

  return {
    hasNextPage: page < totalPages,
    hasPreviousPage: page > 1 && totalPages > 0,
    page,
    pageSize,
    totalItems: input.totalItems,
    totalPages,
  };
}
