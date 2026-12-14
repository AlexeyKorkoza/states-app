import { z } from "zod";

const safeCountSchema = z.number().refine((value: number): boolean => {
  return Number.isSafeInteger(value) && value >= 0;
});

function isAbsoluteHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

/**
 * One state row, including the absolute detail URL supplied by the API.
 */
export const stateListItemSchema = z.strictObject({
  counties: safeCountSchema,
  detail: z.string().refine(isAbsoluteHttpUrl),
  population: safeCountSchema,
  state: z.string().min(1),
});
