import type { z } from "zod";

import { stateResponseSchema } from "../schemas/state-response.schema.ts";

/**
 * One state row in the paginated state list.
 */
export type StateListItemDto = z.infer<
  (typeof stateResponseSchema)["stateListItem"]
>;
