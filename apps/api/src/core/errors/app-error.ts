type ErrorCode =
  "INTERNAL_ERROR" | "NOT_FOUND" | "SERVICE_UNAVAILABLE" | "VALIDATION_ERROR";

type AppErrorOptions = Readonly<{
  code: ErrorCode;
  message: string;
  statusCode: number;
}>;

/**
 * Error carrying an HTTP status, a stable code, and a safe client message.
 */
export class AppError extends Error {
  public readonly code: ErrorCode;
  public readonly statusCode: number;

  /**
   * Creates an application error.
   * @param options - Status, stable code, and safe message.
   */
  public constructor(options: AppErrorOptions) {
    super(options.message);
    this.name = "AppError";
    this.code = options.code;
    this.statusCode = options.statusCode;
  }
}
