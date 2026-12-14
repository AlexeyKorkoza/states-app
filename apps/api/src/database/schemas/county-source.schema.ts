import { z } from "zod";

function isCanonicalName(value: string): boolean {
  return value.length > 0 && value === value.trim();
}

function isNonNegativeInteger(value: number): boolean {
  return Number.isSafeInteger(value) && value >= 0;
}

const canonicalNameSchema = z
  .string()
  .refine(
    isCanonicalName,
    "Name must be non-empty and must not have surrounding whitespace",
  );

const nonNegativeIntegerSchema = z
  .number()
  .refine(isNonNegativeInteger, "Value must be a non-negative integer");

/**
 * Validates one county entry from a state detail file.
 */
export const countySourceSchema = z.strictObject({
  county: canonicalNameSchema,
  population: nonNegativeIntegerSchema,
});
