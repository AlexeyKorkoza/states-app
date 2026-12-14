import { z } from "zod";

const nonNegativeIntegerSchema = z.number().int().nonnegative();

const paginationMetadataSchema = z.strictObject({
  hasNextPage: z.boolean(),
  hasPreviousPage: z.boolean(),
  page: nonNegativeIntegerSchema,
  pageSize: nonNegativeIntegerSchema,
  totalItems: nonNegativeIntegerSchema,
  totalPages: nonNegativeIntegerSchema,
});

const countyListItemSchema = z.strictObject({
  name: z.string().min(1),
  population: nonNegativeIntegerSchema,
});

const stateListItemSchema = z.strictObject({
  counties: nonNegativeIntegerSchema,
  detail: z.url(),
  population: nonNegativeIntegerSchema,
  state: z.string().min(1),
});

const stateListPageSchema = z.strictObject({
  items: z.array(stateListItemSchema),
  pagination: paginationMetadataSchema,
});

const stateDetailSchema = z.strictObject({
  counties: nonNegativeIntegerSchema,
  countyPopulation: nonNegativeIntegerSchema,
  items: z.array(countyListItemSchema),
  pagination: paginationMetadataSchema,
  population: nonNegativeIntegerSchema,
  populationMatch: z.boolean(),
  state: z.string().min(1),
});

const errorResponseSchema = z.strictObject({
  code: z.enum([
    "INTERNAL_ERROR",
    "NOT_FOUND",
    "SERVICE_UNAVAILABLE",
    "VALIDATION_ERROR",
  ]),
  message: z.string().min(1),
  requestId: z.string().min(1),
});

/**
 * Response DTO schemas for state routes and the shared error envelope.
 * TypeScript DTO types are inferred from these objects.
 */
export const stateResponseSchema = {
  countyListItem: countyListItemSchema,
  error: errorResponseSchema,
  paginationMetadata: paginationMetadataSchema,
  stateDetail: stateDetailSchema,
  stateListItem: stateListItemSchema,
  stateListPage: stateListPageSchema,
} as const;
