type ApiErrorCode =
  "INTERNAL_ERROR" | "NOT_FOUND" | "SERVICE_UNAVAILABLE" | "VALIDATION_ERROR";

type ApiErrorOptions = Readonly<{
  code: ApiErrorCode;
  message: string;
  requestId: string;
  status: number;
}>;

/**
 * Error carrying the HTTP status and stable JSON error envelope from the API.
 */
export class ApiError extends Error {
  public readonly code: ApiErrorCode;
  public readonly requestId: string;
  public readonly status: number;

  /**
   * Creates an API error from a non-2xx error envelope.
   * @param options - Status and envelope fields returned by the API.
   */
  public constructor(options: ApiErrorOptions) {
    super(options.message);
    this.name = "ApiError";
    this.code = options.code;
    this.requestId = options.requestId;
    this.status = options.status;
  }
}
