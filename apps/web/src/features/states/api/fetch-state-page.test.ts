import { beforeEach, describe, expect, it, vi } from "vitest";

import { requestJson } from "../../../shared/api/api-client";
import { fetchStatePage } from "./fetch-state-page";

vi.mock("../../../shared/api/api-client", () => {
  return {
    requestJson: vi.fn(),
  };
});

const requestJsonMock = vi.mocked(requestJson);

const pagination = {
  hasNextPage: false,
  hasPreviousPage: false,
  page: 1,
  pageSize: 20,
  totalItems: 1,
  totalPages: 1,
};

const alabama = {
  counties: 67,
  population: 5024279,
  state: "Alabama",
};

describe("fetchStatePage", () => {
  beforeEach(() => {
    requestJsonMock.mockReset();
  });

  it("returns a validated state page", async () => {
    requestJsonMock.mockResolvedValue({ items: [alabama], pagination });

    const actual = await fetchStatePage(1);

    expect(actual.items).toEqual([alabama]);
    expect(actual.pagination).toEqual(pagination);
    expect(requestJsonMock).toHaveBeenCalledWith({
      path: "states?page=1&pageSize=20",
    });
  });

  it("rejects a page that is missing pagination metadata", async () => {
    requestJsonMock.mockResolvedValue({ items: [alabama] });

    await expect(fetchStatePage(1)).rejects.toThrow();
  });

  it("rejects an unsafe population aggregate", async () => {
    requestJsonMock.mockResolvedValue({
      items: [{ ...alabama, population: Number.MAX_SAFE_INTEGER + 1 }],
      pagination,
    });

    await expect(fetchStatePage(1)).rejects.toThrow();
  });

  it("rejects a state row that includes a detail URL", async () => {
    requestJsonMock.mockResolvedValue({
      items: [
        { ...alabama, detail: "http://localhost:3000/api/state/Alabama" },
      ],
      pagination,
    });

    await expect(fetchStatePage(1)).rejects.toThrow();
  });
});
