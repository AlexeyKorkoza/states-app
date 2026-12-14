import type { z } from "zod";

import { stateResponseSchema } from "../schemas/state-response.schema.ts";

/**
 * One page of states and its pagination metadata.
 */
export type StateListPageDto = z.infer<
  (typeof stateResponseSchema)["stateListPage"]
>;
