import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";

import { server } from "../../../shared/test/test-server";
import { fetchStateDetailPage } from "./fetch-state-detail-page";

const DETAIL_URL = "http://localhost:3000/api/state/New%20York";

const pagination = {
  hasNextPage: true,
  hasPreviousPage: false,
  page: 1,
  pageSize: 50,
  totalItems: 62,
  totalPages: 2,
} as const;

const detailPage = {
  counties: 62,
  countyPopulation: 20201249,
  items: [{ name: "Albany", population: 314848 }],
  pagination,
  population: 20201249,
  populationMatch: true,
  state: "New York",
} as const;

describe("fetchStateDetailPage", () => {
  it("loads the page from the supplied detail URL", async () => {
    server.use(
      http.get(DETAIL_URL, ({ request }) => {
        const url = new URL(request.url);
        expect(url.searchParams.get("page")).toBe("2");
        expect(url.searchParams.get("pageSize")).toBe("50");
        return HttpResponse.json(detailPage);
      }),
    );

    const actual = await fetchStateDetailPage(DETAIL_URL, 2);

    expect(actual).toEqual(detailPage);
  });

  it("rejects a detail page that is missing pagination metadata", async () => {
    const { pagination: removedPagination, ...withoutPagination } = detailPage;
    expect(removedPagination.page).toBe(1);
    server.use(
      http.get(DETAIL_URL, () => {
        return HttpResponse.json(withoutPagination);
      }),
    );

    await expect(fetchStateDetailPage(DETAIL_URL, 1)).rejects.toThrow();
  });

  it("rejects an unsafe county population aggregate", async () => {
    server.use(
      http.get(DETAIL_URL, () => {
        return HttpResponse.json({
          ...detailPage,
          countyPopulation: Number.MAX_SAFE_INTEGER + 1,
        });
      }),
    );

    await expect(fetchStateDetailPage(DETAIL_URL, 1)).rejects.toThrow();
  });

  it("rejects an invalid county item", async () => {
    server.use(
      http.get(DETAIL_URL, () => {
        return HttpResponse.json({
          ...detailPage,
          items: [{ name: "", population: -1 }],
        });
      }),
    );

    await expect(fetchStateDetailPage(DETAIL_URL, 1)).rejects.toThrow();
  });
});
