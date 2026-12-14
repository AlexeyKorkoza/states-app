import { z } from "zod";

import { PAGINATION_LIMITS } from "../constants/pagination-limits.ts";
import { createIntegerQuerySchema } from "./integer-query.schema.ts";

/**
 * Query validation for `GET /api/states`.
 * Page defaults to 1 and page size defaults to 20, with a maximum of 100.
 */
export const listStatesQuerySchema = z.object({
  page: createIntegerQuerySchema({
    defaultValue: PAGINATION_LIMITS.defaultPage,
    maximum: Number.MAX_SAFE_INTEGER,
  }),
  pageSize: createIntegerQuerySchema({
    defaultValue: PAGINATION_LIMITS.defaultStatePageSize,
    maximum: PAGINATION_LIMITS.maximumPageSize,
  }),
});
