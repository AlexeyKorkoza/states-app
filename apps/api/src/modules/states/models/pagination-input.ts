/**
 * Requested page window and the known item total.
 */
export type PaginationInput = Readonly<{
  defaultPageSize: number;
  page?: number | undefined;
  pageSize?: number | undefined;
  totalItems: number;
}>;
