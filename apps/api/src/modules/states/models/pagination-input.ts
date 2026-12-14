/**
 * Requested page window and the known item total.
 */
export type PaginationInput = Readonly<{
  defaultPageSize: number;
  page?: number;
  pageSize?: number;
  totalItems: number;
}>;
