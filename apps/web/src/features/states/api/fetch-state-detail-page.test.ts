import { beforeEach, describe, expect, it, vi } from "vitest";

import { requestJson } from "../../../shared/api/api-client";
import { fetchStateDetailPage } from "./fetch-state-detail-page";

vi.mock("../../../shared/api/api-client", () => {
  return {
    requestJson: vi.fn(),
  };
});

const requestJsonMock = vi.mocked(requestJson);

const DETAIL_URL = "http://localhost:3000/api/state/New%20York";

const pagination = {
  hasNextPage: true,
  hasPreviousPage: false,
  page: 1,
  pageSize: 50,
  totalItems: 62,
  totalPages: 2,
};

const detailPage = {
  counties: 62,
  countyPopulation: 20201249,
  items: [{ name: "Albany", population: 314848 }],
  pagination,
  population: 20201249,
  populationMatch: true,
  state: "New York",
};

describe("fetchStateDetailPage", () => {
  beforeEach(() => {
    requestJsonMock.mockReset();
  });

  it("loads the page from the supplied detail URL", async () => {
    requestJsonMock.mockResolvedValue(detailPage);

    const actual = await fetchStateDetailPage(DETAIL_URL, 2);

    expect(actual).toEqual(detailPage);
    expect(requestJsonMock).toHaveBeenCalledWith({
      path: `${DETAIL_URL}?page=2&pageSize=50`,
    });
  });

  it("rejects a detail page that is missing pagination metadata", async () => {
    const { pagination: removedPagination, ...withoutPagination } = detailPage;
    expect(removedPagination.page).toBe(1);
    requestJsonMock.mockResolvedValue(withoutPagination);

    await expect(fetchStateDetailPage(DETAIL_URL, 1)).rejects.toThrow();
  });

  it("rejects an unsafe county population aggregate", async () => {
    requestJsonMock.mockResolvedValue({
      ...detailPage,
      countyPopulation: Number.MAX_SAFE_INTEGER + 1,
    });

    await expect(fetchStateDetailPage(DETAIL_URL, 1)).rejects.toThrow();
  });

  it("rejects an invalid county item", async () => {
    requestJsonMock.mockResolvedValue({
      ...detailPage,
      items: [{ name: "", population: -1 }],
    });

    await expect(fetchStateDetailPage(DETAIL_URL, 1)).rejects.toThrow();
  });
});
