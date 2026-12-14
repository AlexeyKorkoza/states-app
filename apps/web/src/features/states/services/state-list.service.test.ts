import { describe, expect, it } from "vitest";

import { StateListService } from "./state-list.service";

const service = new StateListService();

const alabama = {
  counties: 67,
  detail: "http://localhost:3000/api/state/Alabama",
  population: 5024279,
  state: "Alabama",
};

const maine = {
  counties: 16,
  detail: "http://localhost:3000/api/state/Maine",
  population: 1362359,
  state: "Maine",
};

function createPage(
  items: readonly (typeof alabama)[],
  page: number,
  hasNextPage: boolean,
) {
  return {
    items: [...items],
    pagination: {
      hasNextPage,
      hasPreviousPage: page > 1,
      page,
      pageSize: 20,
      totalItems: items.length,
      totalPages: hasNextPage ? page + 1 : page,
    },
  };
}

describe("StateListService", () => {
  it("keeps the first row when a detail URL is repeated", () => {
    const inputPages = [
      createPage([alabama, maine], 1, true),
      createPage([alabama], 2, false),
    ];
    const actualStates = service.flattenPages(inputPages);
    const expectedStates = [alabama, maine];

    expect(actualStates).toEqual(expectedStates);
  });

  it("returns no rows when no pages are loaded", () => {
    const actualStates = service.flattenPages([]);

    expect(actualStates).toEqual([]);
  });

  it("uses the error message when the query failed with an Error", () => {
    const actualMessage = service.readErrorMessage(
      new Error("States are unavailable"),
    );

    expect(actualMessage).toBe("States are unavailable");
  });

  it("uses a fallback message when the failure has no message", () => {
    const actualMessage = service.readErrorMessage(null);

    expect(actualMessage).toBe("Something went wrong while loading states.");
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
