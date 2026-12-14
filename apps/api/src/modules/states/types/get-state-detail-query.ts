/**
 * State path value and an optional county page window.
 */
export type GetStateDetailQuery = Readonly<{
  page?: number;
  pageSize?: number;
  stateName: string;
}>;
