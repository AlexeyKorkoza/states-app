import { describe, expect, it } from "vitest";

import { parseWebEnvironment } from "./environment";

describe("parseWebEnvironment", () => {
  it("parses an absolute http API base URL that includes a path prefix", () => {
    const actual = parseWebEnvironment({
      VITE_API_BASE_URL: "http://localhost:3000/api",
    });

    expect(actual.apiBaseUrl).toBeInstanceOf(URL);
    expect(actual.apiBaseUrl.href).toBe("http://localhost:3000/api");
  });

  it("parses an absolute https API base URL", () => {
    const actual = parseWebEnvironment({
      VITE_API_BASE_URL: "https://api.example.com/v1",
    });

    expect(actual.apiBaseUrl.href).toBe("https://api.example.com/v1");
  });

  it("rejects a missing API base URL", () => {
    expect(() => {
      parseWebEnvironment({});
    }).toThrow();
  });

  it.each(["", "   "])(
    "rejects an empty API base URL %j",
    (apiBaseUrl: string) => {
      expect(() => {
        parseWebEnvironment({ VITE_API_BASE_URL: apiBaseUrl });
      }).toThrow();
    },
  );

  it.each(["/api", "localhost:3000", "api/states"])(
    "rejects a relative API base URL %s",
    (apiBaseUrl: string) => {
      expect(() => {
        parseWebEnvironment({ VITE_API_BASE_URL: apiBaseUrl });
      }).toThrow();
    },
  );

  it.each(["ftp://example.com/api", "ws://example.com/api", "file:///tmp/api"])(
    "rejects a non-http API base URL %s",
    (apiBaseUrl: string) => {
      expect(() => {
        parseWebEnvironment({ VITE_API_BASE_URL: apiBaseUrl });
      }).toThrow();
    },
  );
});
