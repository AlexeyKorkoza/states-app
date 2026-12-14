import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";

import { server } from "../../../shared/test/test-server";
import { fetchStatePage } from "./fetch-state-page";

const STATES_URL = "http://localhost:3000/api/states";

const pagination = {
  hasNextPage: false,
  hasPreviousPage: false,
  page: 1,
  pageSize: 20,
  totalItems: 1,
  totalPages: 1,
} as const;

const alabama = {
  counties: 67,
  detail: "http://localhost:3000/api/state/Alabama",
  population: 5024279,
  state: "Alabama",
} as const;

describe("fetchStatePage", () => {
  it("returns a validated state page", async () => {
    server.use(
      http.get(STATES_URL, ({ request }) => {
        const url = new URL(request.url);
        expect(url.searchParams.get("page")).toBe("1");
        expect(url.searchParams.get("pageSize")).toBe("20");
        return HttpResponse.json({ items: [alabama], pagination });
      }),
    );

    const actual = await fetchStatePage(1);

    expect(actual.items).toEqual([alabama]);
    expect(actual.pagination).toEqual(pagination);
  });

  it("rejects a page that is missing pagination metadata", async () => {
    server.use(
      http.get(STATES_URL, () => {
        return HttpResponse.json({ items: [alabama] });
      }),
    );

    await expect(fetchStatePage(1)).rejects.toThrow();
  });

  it("rejects an unsafe population aggregate", async () => {
    server.use(
      http.get(STATES_URL, () => {
        return HttpResponse.json({
          items: [{ ...alabama, population: Number.MAX_SAFE_INTEGER + 1 }],
          pagination,
        });
      }),
    );

    await expect(fetchStatePage(1)).rejects.toThrow();
  });

  it("rejects a malformed detail URL", async () => {
    server.use(
      http.get(STATES_URL, () => {
        return HttpResponse.json({
          items: [{ ...alabama, detail: "not-a-url" }],
          pagination,
        });
      }),
    );

    await expect(fetchStatePage(1)).rejects.toThrow();
  });
});
