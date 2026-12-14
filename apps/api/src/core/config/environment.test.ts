import { describe, expect, it } from "vitest";

import { parseEnvironment } from "./environment.ts";

const validEnvironment = {
  API_PORT: "3000",
  CORS_ORIGINS: "http://localhost:5173, http://127.0.0.1:4173",
  DATABASE_URL: "postgresql://states:states@localhost:5432/states",
  LOG_LEVEL: "info",
  NODE_ENV: "test",
  PUBLIC_API_URL: "https://api.example.com/v1",
} as const;

describe("parseEnvironment", () => {
  it("parses a valid configuration", () => {
    const actual = parseEnvironment({ ...validEnvironment });

    expect(actual.allowedOrigins).toEqual([
      "http://localhost:5173",
      "http://127.0.0.1:4173",
    ]);
    expect(actual.apiPort).toBe(3000);
    expect(actual.databaseUrl).toBe(validEnvironment.DATABASE_URL);
    expect(actual.logLevel).toBe("info");
    expect(actual.nodeEnvironment).toBe("test");
    expect(actual.publicApiUrl).toBeInstanceOf(URL);
    expect(actual.publicApiUrl.href).toBe("https://api.example.com/v1");
  });

  it("rejects a missing database URL", () => {
    const input: NodeJS.ProcessEnv = { ...validEnvironment };
    delete input.DATABASE_URL;

    expect(() => {
      parseEnvironment(input);
    }).toThrow();
  });

  it("rejects a non-postgres database URL", () => {
    expect(() => {
      parseEnvironment({
        ...validEnvironment,
        DATABASE_URL: "mysql://localhost:3306/states",
      });
    }).toThrow();
  });

  it.each(["/relative", "ftp://example.com", "localhost:3000"])(
    "rejects invalid public API URL %s",
    (publicApiUrl: string) => {
      expect(() => {
        parseEnvironment({
          ...validEnvironment,
          PUBLIC_API_URL: publicApiUrl,
        });
      }).toThrow();
    },
  );

  it.each(["", "   ", "ftp://example.com", "http://localhost:5173, "])(
    "rejects invalid CORS origins %j",
    (corsOrigins: string) => {
      expect(() => {
        parseEnvironment({
          ...validEnvironment,
          CORS_ORIGINS: corsOrigins,
        });
      }).toThrow();
    },
  );

  it.each(["0", "65536", "3000.5", "abc"])(
    "rejects invalid port %s",
    (apiPort: string) => {
      expect(() => {
        parseEnvironment({
          ...validEnvironment,
          API_PORT: apiPort,
        });
      }).toThrow();
    },
  );

  it("rejects an unsupported log level", () => {
    expect(() => {
      parseEnvironment({
        ...validEnvironment,
        LOG_LEVEL: "verbose",
      });
    }).toThrow();
  });
});
