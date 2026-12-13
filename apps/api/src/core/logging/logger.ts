import pino from "pino";

/**
 * Creates a structured logger for the configured level.
 * @param logLevel - One of Pino's level names.
 * @returns A Pino logger.
 */
export function createLogger(logLevel: string): pino.Logger {
  return pino({ level: logLevel });
}
