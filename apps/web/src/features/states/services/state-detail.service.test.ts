import { describe, expect, it } from "vitest";

import { StateDetailService } from "./state-detail.service";

const service = new StateDetailService();

const autauga = {
  name: "Autauga",
  population: 58805,
};

const baldwin = {
  name: "Baldwin",
  population: 231767,
};

function createPage(
  items: readonly (typeof autauga)[],
  page: number,
  hasNextPage: boolean,
) {
  return {
    counties: 67,
    countyPopulation: 5024279,
    items: [...items],
    pagination: {
      hasNextPage,
      hasPreviousPage: page > 1,
      page,
      pageSize: 50,
      totalItems: items.length,
      totalPages: hasNextPage ? page + 1 : page,
    },
    population: 5024279,
    populationMatch: true,
    state: "Alabama",
  };
}

describe("StateDetailService", () => {
  it("keeps the first row when a county name is repeated", () => {
    const inputPages = [
      createPage([autauga, baldwin], 1, true),
      createPage([autauga], 2, false),
    ];
    const actualCounties = service.flattenPages(inputPages);
    const expectedCounties = [autauga, baldwin];

    expect(actualCounties).toEqual(expectedCounties);
  });

  it("returns no rows when no pages are loaded", () => {
    const actualCounties = service.flattenPages([]);

    expect(actualCounties).toEqual([]);
  });

  it("uses the error message when the query failed with an Error", () => {
    const actualMessage = service.readErrorMessage(
      new Error("Counties are unavailable"),
    );

    expect(actualMessage).toBe("Counties are unavailable");
  });

  it("uses a fallback message when the failure has no message", () => {
    const actualMessage = service.readErrorMessage(null);

    expect(actualMessage).toBe(
      "Something went wrong while loading state details.",
    );
  });

  it("loads the next page only when one exists and no request is active or failed", () => {
    const actualCanLoad = service.canLoadNextPage({
      hasNextPage: true,
      isFetchNextPageError: false,
      isFetchingNextPage: false,
    });
    const actualBlocked = service.canLoadNextPage({
      hasNextPage: true,
      isFetchNextPageError: true,
      isFetchingNextPage: false,
    });

    expect(actualCanLoad).toBe(true);
    expect(actualBlocked).toBe(false);
  });
});
