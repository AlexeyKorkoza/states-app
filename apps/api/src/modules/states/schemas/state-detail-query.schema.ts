import { z } from "zod";

import { PAGINATION_LIMITS } from "../constants/pagination-limits.ts";
import { createIntegerQuerySchema } from "./integer-query.schema.ts";

/**
 * County page query for `GET /api/state/:stateName`.
 * Page defaults to 1 and page size defaults to 50, with a maximum of 100.
 */
export const stateDetailQuerySchema = z.object({
  page: createIntegerQuerySchema({
    defaultValue: PAGINATION_LIMITS.defaultPage,
    maximum: Number.MAX_SAFE_INTEGER,
  }),
  pageSize: createIntegerQuerySchema({
    defaultValue: PAGINATION_LIMITS.defaultCountyPageSize,
    maximum: PAGINATION_LIMITS.maximumPageSize,
  }),
});
