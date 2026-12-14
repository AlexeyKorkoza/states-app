import { z } from "zod";

import { paginationSchema } from "./pagination.schema";
import { stateListItemSchema } from "./state-list-item.schema";

/**
 * One page of the state collection.
 */
export const statePageSchema = z.strictObject({
  items: z.array(stateListItemSchema),
  pagination: paginationSchema,
});
