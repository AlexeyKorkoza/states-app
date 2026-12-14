import { z } from "zod";

const HTTP_PROTOCOLS: ReadonlySet<string> = new Set(["http:", "https:"]);

type WebEnvironment = Readonly<{
  apiBaseUrl: URL;
}>;

type WebEnvironmentSource = Readonly<{
  VITE_API_BASE_URL?: string;
}>;

function readUrl(value: string): URL | undefined {
  try {
    return new URL(value);
  } catch {
    return undefined;
  }
}

function isAbsoluteHttpUrl(url: URL): boolean {
  return HTTP_PROTOCOLS.has(url.protocol) && url.host.length > 0;
}

const apiBaseUrlSchema = z.string().transform((value, context) => {
  const url = readUrl(value);
  if (url === undefined || !isAbsoluteHttpUrl(url)) {
    context.addIssue("Invalid API base URL");
    return z.NEVER;
  }
  return url;
});

const webEnvironmentSchema = z
  .object({
    VITE_API_BASE_URL: apiBaseUrlSchema,
  })
  .transform((value) => {
    return {
      apiBaseUrl: value.VITE_API_BASE_URL,
    };
  });

/**
 * Parses and validates web runtime configuration.
 * @param source - Environment values to validate. This parser does not read `import.meta.env`.
 * @returns The validated web environment.
 */
export function parseWebEnvironment(
  source: WebEnvironmentSource,
): WebEnvironment {
  return webEnvironmentSchema.parse(source);
}
