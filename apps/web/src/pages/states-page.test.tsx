import { fireEvent, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { App } from "../app/app";
import { fetchStateDetailPage } from "../features/states/api/fetch-state-detail-page";
import { fetchStatePage } from "../features/states/api/fetch-state-page";
import { renderWithProviders } from "../shared/test/render-with-providers";

vi.mock("../features/states/api/fetch-state-page", () => {
  return {
    fetchStatePage: vi.fn(),
  };
});

vi.mock("../features/states/api/fetch-state-detail-page", () => {
  return {
    fetchStateDetailPage: vi.fn(),
  };
});

const fetchStatePageMock = vi.mocked(fetchStatePage);
const fetchStateDetailPageMock = vi.mocked(fetchStateDetailPage);

const alabama = {
  counties: 67,
  population: 5024279,
  state: "Alabama",
};

const maine = {
  counties: 16,
  population: 1362359,
  state: "Maine",
};

const DESKTOP_COLUMNS =
  "lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,2fr)]";

function createStatePage(items: readonly (typeof alabama)[]) {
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

function createDetailPage() {
  return {
    counties: 67,
    countyPopulation: 5024279,
    items: [
      {
        name: "Autauga",
        population: 58805,
      },
    ],
    pagination: {
      hasNextPage: false,
      hasPreviousPage: false,
      page: 1,
      pageSize: 50,
      totalItems: 1,
      totalPages: 1,
    },
    population: 5024279,
    populationMatch: true,
    state: "Alabama",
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

function renderPage(): HTMLElement {
  const view = renderWithProviders(<App />);
  const shell = view.container.firstElementChild;
  if (!(shell instanceof HTMLElement)) {
    throw new Error("App shell was not rendered");
  }

  return shell;
}

function expectBefore(earlier: Node, later: Node): void {
  const position = earlier.compareDocumentPosition(later);
  expect(position & Node.DOCUMENT_POSITION_FOLLOWING).toBe(
    Node.DOCUMENT_POSITION_FOLLOWING,
  );
}

function allStatesRegion(): HTMLElement {
  return screen.getByRole("region", { name: "All states" });
}

function highlightedRegion(): HTMLElement {
  return screen.getByRole("region", { name: "Highlighted states" });
}

function searchBox(): HTMLElement {
  return screen.getByRole("searchbox", { name: "Search highlighted states" });
}

function rowIn(region: HTMLElement, name: string): HTMLElement {
  return within(region).getByRole("button", { name });
}

describe("StatesPage", () => {
  beforeEach(() => {
    fetchStatePageMock.mockReset();
    fetchStateDetailPageMock.mockReset();
    fetchStatePageMock.mockResolvedValue(createStatePage([alabama, maine]));
    fetchStateDetailPageMock.mockResolvedValue(createDetailPage());
    installIntersectionObserver();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("stacks the four areas until the desktop three-column layout", async () => {
    const shell = renderPage();
    const main = screen.getByRole("main");
    const allStates = allStatesRegion();
    const search = searchBox();
    const highlighted = highlightedRegion();
    const details = screen.getByRole("region", { name: "State details" });

    expect(
      await within(allStates).findByRole("button", { name: "Alabama" }),
    ).toBeTruthy();
    expectBefore(allStates, search);
    expectBefore(search, highlighted);
    expectBefore(highlighted, details);
    expect(search.parentElement).toBe(highlighted.parentElement);
    expect(search.parentElement?.parentElement).toBe(main);
    expect(allStates.parentElement).toBe(main);
    expect(details.parentElement).toBe(main);
    expect(search.parentElement?.className).toContain("flex-col");
    expect(shell.className).toContain("min-h-dvh");
    expect(main.className).toContain("grid");
    expect(main.className).toContain("grid-cols-1");
    expect(main.className).toContain(DESKTOP_COLUMNS);
    expect(main.className).toContain("lg:h-dvh");
    expect(main.className).toContain("lg:overflow-hidden");
    expect(main.className).not.toMatch(/md:grid-cols-/);
    expect(main.className).not.toContain("xl:grid-cols-3");
    expect(
      screen.getByText("Select a state to see its population and counties."),
    ).toBeTruthy();
  });

  it("associates search with List #2 and leaves List #1 unchanged", async () => {
    renderPage();
    const allStates = allStatesRegion();
    await within(allStates).findByRole("button", { name: "Alabama" });
    const callsBeforeSearch = fetchStatePageMock.mock.calls.length;
    fireEvent.keyDown(rowIn(allStates, "Alabama"), { key: " " });
    fireEvent.keyDown(rowIn(allStates, "Maine"), { key: " " });

    const search = searchBox();
    const highlighted = highlightedRegion();
    expect(highlighted.id).not.toBe("");
    expect(search.getAttribute("aria-controls")).toBe(highlighted.id);

    fireEvent.change(search, { target: { value: "mai" } });

    expect(
      within(highlighted).getByRole("button", { name: /Maine/ }),
    ).toBeTruthy();
    expect(
      within(highlighted).queryByRole("button", { name: /Alabama/ }),
    ).toBeNull();
    expect(
      within(allStates).getByRole("button", { name: /Alabama/ }),
    ).toBeTruthy();
    expect(
      within(allStates).getByRole("button", { name: /Maine/ }),
    ).toBeTruthy();
    expect(fetchStatePageMock.mock.calls.length).toBe(callsBeforeSearch);
    expect(fetchStateDetailPageMock).not.toHaveBeenCalled();
  });

  it("keeps state rows keyboard reachable with visible selection and highlight status", async () => {
    renderPage();
    const allStates = allStatesRegion();
    const alabamaRow = await within(allStates).findByRole("button", {
      name: "Alabama",
    });

    alabamaRow.focus();
    expect(document.activeElement).toBe(alabamaRow);
    expect(alabamaRow.className).toContain("focus-visible:ring-3");

    fireEvent.keyDown(alabamaRow, { key: " " });
    expect(alabamaRow.getAttribute("aria-pressed")).toBe("true");
    expect(alabamaRow.getAttribute("aria-selected")).toBe("false");
    expect(within(alabamaRow).getByText("Highlighted")).toBeTruthy();
    expect(
      within(highlightedRegion()).getByRole("button", { name: /Alabama/ }),
    ).toBeTruthy();

    fireEvent.keyDown(alabamaRow, { key: "Enter" });
    expect(alabamaRow.getAttribute("aria-selected")).toBe("true");
    expect(
      await screen.findByRole("status", { name: "Populations match" }),
    ).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Alabama" })).toBeTruthy();
  });

  it("bounds both state lists and the county list inside the page", async () => {
    renderPage();
    const allStates = allStatesRegion();
    const alabamaRow = await within(allStates).findByRole("button", {
      name: "Alabama",
    });
    const stateScroll = screen.getByTestId("state-list-scroll");
    const highlightedScroll = screen.getByTestId(
      "highlighted-state-list-scroll",
    );

    expect(stateScroll.className).toContain("h-72");
    expect(stateScroll.className).toContain("overflow-y-auto");
    expect(highlightedScroll.className).toContain("h-72");
    expect(highlightedScroll.className).toContain("overflow-y-auto");

    fireEvent.keyDown(alabamaRow, { key: "Enter" });
    const countyScroll = await screen.findByTestId("county-list-scroll");
    expect(countyScroll.className).toContain("h-72");
    expect(countyScroll.className).toContain("overflow-y-auto");
    expect(within(countyScroll).getByText("Autauga")).toBeTruthy();
  });
});
