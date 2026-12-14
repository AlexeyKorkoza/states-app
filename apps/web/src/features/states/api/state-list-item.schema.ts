import { z } from "zod";

const safeCountSchema = z.number().refine((value: number): boolean => {
  return Number.isSafeInteger(value) && value >= 0;
});

/**
 * One state row returned by the state list.
 */
export const stateListItemSchema = z.strictObject({
  counties: safeCountSchema,
  population: safeCountSchema,
  state: z.string().min(1),
});
