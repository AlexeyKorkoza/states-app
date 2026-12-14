import type { z } from "zod";

import { stateResponseSchema } from "../schemas/state-response.schema.ts";

/**
 * One state, its whole-state county totals, and one county page.
 */
export type StateDetailDto = z.infer<
  (typeof stateResponseSchema)["stateDetail"]
>;
