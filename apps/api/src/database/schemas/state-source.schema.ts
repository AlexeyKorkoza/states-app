import { z } from "zod";

/**
 * Supplied detail URLs use the placeholder port "nnn", which `new URL()` rejects.
 */
const STATE_DETAIL_URL_PATTERN = /^https?:\/\/[^/\s]+\/state\/([^/?#]+)\/?$/;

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
 * Validates one state entry from the supplied state-list JSON.
 */
export const stateSourceSchema = z.strictObject({
  counties: nonNegativeIntegerSchema,
  detail: z
    .string()
    .regex(STATE_DETAIL_URL_PATTERN, "Detail must be an HTTP state URL"),
  population: nonNegativeIntegerSchema,
  state: canonicalNameSchema,
});
