import type { z } from "zod";

import { stateResponseSchema } from "../schemas/state-response.schema.ts";

/**
 * County name and population shown on a state detail page.
 */
export type CountyListItemDto = z.infer<
  (typeof stateResponseSchema)["countyListItem"]
>;
