/**
 * Requested page window and the known item total.
 */
export type PaginationInputDto = Readonly<{
  defaultPageSize: number;
  page?: number | undefined;
  pageSize?: number | undefined;
  totalItems: number;
}>;
