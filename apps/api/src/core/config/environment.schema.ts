import { z } from "zod";

const MIN_API_PORT = 1;
const MAX_API_PORT = 65535;
const DATABASE_PROTOCOLS: ReadonlySet<string> = new Set([
  "postgres:",
  "postgresql:",
]);
const HTTP_PROTOCOLS: ReadonlySet<string> = new Set(["http:", "https:"]);
const LOG_LEVELS = [
  "fatal",
  "error",
  "warn",
  "info",
  "debug",
  "trace",
] as const;
const NODE_ENVIRONMENTS = ["development", "test", "production"] as const;

function readUrl(value: string): URL | undefined {
  try {
    return new URL(value);
  } catch {
    return undefined;
  }
}

function isHttpProtocol(protocol: string): boolean {
  return HTTP_PROTOCOLS.has(protocol);
}

function isDatabaseUrl(value: string): boolean {
  const url = readUrl(value);
  if (url === undefined) {
    return false;
  }
  return DATABASE_PROTOCOLS.has(url.protocol) && url.host.length > 0;
}

function isAbsoluteHttpOriginUrl(url: URL): boolean {
  return (
    isHttpProtocol(url.protocol) &&
    url.pathname === "/" &&
    url.search.length === 0 &&
    url.hash.length === 0 &&
    url.username.length === 0 &&
    url.password.length === 0
  );
}

const databaseUrlSchema = z.string().refine(isDatabaseUrl);

const publicApiUrlSchema = z.string().transform((value, context) => {
  const url = readUrl(value);
  if (url === undefined || !isHttpProtocol(url.protocol)) {
    context.addIssue("Invalid public API URL");
    return z.NEVER;
  }
  return url;
});

const allowedOriginsSchema = z.string().transform((value, context) => {
  const origins: string[] = [];
  for (const entry of value.split(",")) {
    const origin = entry.trim();
    const url = readUrl(origin);
    if (
      origin.length === 0 ||
      url === undefined ||
      !isAbsoluteHttpOriginUrl(url)
    ) {
      context.addIssue("Invalid CORS origin");
      return z.NEVER;
    }
    origins.push(url.origin);
  }
  return origins;
});

const apiPortSchema = z
  .string()
  .regex(/^[1-9]\d*$/)
  .transform((value) => Number(value))
  .refine((value) => value >= MIN_API_PORT && value <= MAX_API_PORT);

/**
 * Validates process environment variables and maps them to runtime settings.
 */
export const environmentSchema = z
  .object({
    API_PORT: apiPortSchema,
    CORS_ORIGINS: allowedOriginsSchema,
    DATABASE_URL: databaseUrlSchema,
    LOG_LEVEL: z.enum(LOG_LEVELS),
    NODE_ENV: z.enum(NODE_ENVIRONMENTS),
    PUBLIC_API_URL: publicApiUrlSchema,
  })
  .transform((value) => {
    return {
      allowedOrigins: value.CORS_ORIGINS,
      apiPort: value.API_PORT,
      databaseUrl: value.DATABASE_URL,
      logLevel: value.LOG_LEVEL,
      nodeEnvironment: value.NODE_ENV,
      publicApiUrl: value.PUBLIC_API_URL,
    };
  });
