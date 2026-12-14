/**
 * Shared page-number limits for state and county collections.
 * Page size defaults differ: 20 for states and 50 for counties.
 */
export const PAGINATION_LIMITS = {
  defaultCountyPageSize: 50,
  defaultPage: 1,
  defaultStatePageSize: 20,
  maximumPageSize: 100,
} as const;
