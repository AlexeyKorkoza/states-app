import type { z } from "zod";

import { stateResponseSchema } from "../schemas/state-response.schema.ts";

/**
 * Page position derived from a validated request and item total.
 */
export type PaginationMetadataDto = z.infer<
  (typeof stateResponseSchema)["paginationMetadata"]
>;
