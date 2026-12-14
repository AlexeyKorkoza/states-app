import { z } from "zod";

const safeCountSchema = z.number().refine((value: number): boolean => {
  return Number.isSafeInteger(value) && value >= 0;
});

/**
 * One county row inside a state detail page.
 */
export const countyListItemSchema = z.strictObject({
  name: z.string().min(1),
  population: safeCountSchema,
});
