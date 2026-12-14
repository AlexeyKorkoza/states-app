import { z } from "zod";

import { countyListItemSchema } from "./county-list-item.schema";
import { paginationSchema } from "./pagination.schema";

const safeCountSchema = z.number().refine((value: number): boolean => {
  return Number.isSafeInteger(value) && value >= 0;
});

/**
 * One state, its whole-state county totals, and one county page.
 */
export const stateDetailPageSchema = z.strictObject({
  counties: safeCountSchema,
  countyPopulation: safeCountSchema,
  items: z.array(countyListItemSchema),
  pagination: paginationSchema,
  population: safeCountSchema,
  populationMatch: z.boolean(),
  state: z.string().min(1),
});
