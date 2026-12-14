import { z } from "zod";

const safeCountSchema = z.number().refine((value: number): boolean => {
  return Number.isSafeInteger(value) && value >= 0;
});

/**
 * Pagination metadata returned with state and county pages.
 */
export const paginationSchema = z.strictObject({
  hasNextPage: z.boolean(),
  hasPreviousPage: z.boolean(),
  page: safeCountSchema,
  pageSize: safeCountSchema,
  totalItems: safeCountSchema,
  totalPages: safeCountSchema,
});
