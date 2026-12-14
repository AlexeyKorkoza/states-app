import { z, type ZodType } from "zod";

type IntegerQueryOptions = Readonly<{
  defaultValue: number;
  maximum: number;
}>;

/**
 * Parses one positive integer query parameter.
 * Repeated keys are rejected. A missing key uses the default.
 * @param options - Default value and inclusive maximum.
 * @returns A schema that outputs an integer in range.
 */
export function createIntegerQuerySchema(
  options: IntegerQueryOptions,
): ZodType<number> {
  return z.preprocess((value: unknown) => {
    if (Array.isArray(value)) {
      return "";
    }
    return value;
  }, z.coerce.number().int().min(1).max(options.maximum).default(options.defaultValue));
}
