import { AppError } from "../../../core/errors/app-error.ts";
import { PAGINATION_LIMITS } from "../constants/pagination-limits.ts";
import type { PaginationInputDto } from "../dtos/pagination-input.dto.ts";
import type { PaginationMetadataDto } from "../dtos/pagination-metadata.dto.ts";

/**
 * Calculates pagination metadata from a page request and a known total.
 * @param input - Requested page, page size, default page size, and total items.
 * @returns Page metadata including next and previous flags.
 */
export function calculatePagination(
  input: PaginationInputDto,
): PaginationMetadataDto {
  const page = input.page ?? PAGINATION_LIMITS.defaultPage;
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
    pageSize > PAGINATION_LIMITS.maximumPageSize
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
