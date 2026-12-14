/**
 * Page position derived from a validated request and item total.
 */
export type PaginationMetadata = Readonly<{
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}>;
