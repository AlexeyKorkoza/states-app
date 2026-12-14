import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { renderWithProviders } from "../../../shared/test/render-with-providers";
import { fetchStatePage } from "../api/fetch-state-page";
import { StatesUiProvider } from "../state/states-ui-provider";
import { HighlightedStateList } from "./highlighted-state-list";
import { StateList } from "./state-list";
import { StateSearch } from "./state-search";

vi.mock("../api/fetch-state-page", () => {
  return {
    fetchStatePage: vi.fn(),
  };
});

const fetchStatePageMock = vi.mocked(fetchStatePage);

const maine = {
  counties: 16,
  detail: "http://localhost:3000/api/state/Maine",
  population: 1362359,
  state: "Maine",
};

const nevada = {
  counties: 17,
  detail: "http://localhost:3000/api/state/Nevada",
  population: 3104614,
  state: "Nevada",
};

const texas = {
  counties: 254,
  detail: "http://localhost:3000/api/state/Texas",
  population: 29145505,
  state: "Texas",
};

function createPage(items: readonly (typeof maine)[]) {
  return {
    items: [...items],
    pagination: {
      hasNextPage: false,
      hasPreviousPage: false,
      page: 1,
      pageSize: 20,
      totalItems: items.length,
      totalPages: 1,
    },
  };
}

function installIntersectionObserver(): void {
  class MockIntersectionObserver {
    public observe(): void {}

    public disconnect(): void {}

    public unobserve(): void {}

    public takeRecords(): IntersectionObserverEntry[] {
      return [];
    }
  }

  vi.stubGlobal("IntersectionObserver", MockIntersectionObserver);
}

function renderLists(): void {
  renderWithProviders(
    <StatesUiProvider>
      <StateList />
      <StateSearch />
      <HighlightedStateList />
    </StatesUiProvider>,
  );
}

function allStatesRegion(): HTMLElement {
  return screen.getByRole("region", { name: "All states" });
}

function highlightedRegion(): HTMLElement {
  return screen.getByRole("region", { name: "Highlighted states" });
}

function rowByName(region: HTMLElement, name: string): HTMLElement {
  const row = within(region)
    .getAllByRole("button")
    .find((button) => {
      return button.querySelector("span")?.textContent === name;
    });
  if (row === undefined) {
    throw new Error(`Missing state row ${name}`);
  }

  return row;
}

function highlightFromListOne(name: string): void {
  const row = rowByName(allStatesRegion(), name);
  fireEvent.click(row);
  fireEvent.click(row);
}

describe("HighlightedStateList", () => {
  beforeEach(() => {
    fetchStatePageMock.mockReset();
    fetchStatePageMock.mockResolvedValue(createPage([texas, nevada, maine]));
    installIntersectionObserver();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("shows an empty state when nothing is highlighted", async () => {
    renderLists();

    expect(await screen.findByText("No highlighted states.")).toBeTruthy();
    expect(
      screen.queryByText("No highlighted states match your search."),
    ).toBeNull();
  });

  it("adds a highlight from List #1 immediately and removes it from List #2", async () => {
    renderLists();
    await screen.findByRole("button", { name: "Maine" });
    highlightFromListOne("Maine");

    expect(
      within(highlightedRegion()).getByRole("button", { name: /Maine/ }),
    ).toBeTruthy();

    const highlightedMaine = within(highlightedRegion()).getByRole("button", {
      name: /Maine/,
    });
    fireEvent.click(highlightedMaine);
    fireEvent.click(highlightedMaine);

    expect(
      within(highlightedRegion()).queryByRole("button", { name: /Maine/ }),
    ).toBeNull();
    expect(screen.getByText("No highlighted states.")).toBeTruthy();
  });

  it("filters List #2 locally without changing List #1 or requesting another page", async () => {
    renderLists();
    await screen.findByRole("button", { name: "Texas" });
    highlightFromListOne("Texas");
    highlightFromListOne("Nevada");
    highlightFromListOne("Maine");
    const callsBeforeSearch = fetchStatePageMock.mock.calls.length;

    fireEvent.change(
      screen.getByRole("searchbox", { name: "Search highlighted states" }),
      {
        target: { value: "zzz" },
      },
    );

    expect(
      screen.getByText("No highlighted states match your search."),
    ).toBeTruthy();
    expect(rowByName(allStatesRegion(), "Texas")).toBeTruthy();
    expect(rowByName(allStatesRegion(), "Maine")).toBeTruthy();
    expect(fetchStatePageMock.mock.calls.length).toBe(callsBeforeSearch);

    fireEvent.change(
      screen.getByRole("searchbox", { name: "Search highlighted states" }),
      {
        target: { value: "ne" },
      },
    );

    const highlightedNames = within(highlightedRegion())
      .getAllByRole("button")
      .map((button) => {
        return button.querySelector("span")?.textContent;
      });
    expect(highlightedNames).toEqual(["Maine", "Nevada"]);
    expect(rowByName(allStatesRegion(), "Texas")).toBeTruthy();
  });

  it("selects a highlighted state and keeps that selection after unhighlighting", async () => {
    renderLists();
    await screen.findByRole("button", { name: "Maine" });
    const listOneMaine = rowByName(allStatesRegion(), "Maine");
    fireEvent.click(listOneMaine);
    await waitFor(() => {
      expect(listOneMaine.getAttribute("aria-selected")).toBe("true");
    });
    highlightFromListOne("Maine");

    const highlightedMaine = within(highlightedRegion()).getByRole("button", {
      name: /Maine/,
    });
    expect(highlightedMaine.getAttribute("aria-selected")).toBe("true");
    fireEvent.click(highlightedMaine);
    fireEvent.click(highlightedMaine);

    expect(
      within(highlightedRegion()).queryByRole("button", { name: /Maine/ }),
    ).toBeNull();
    expect(listOneMaine.getAttribute("aria-selected")).toBe("true");
  });
});
