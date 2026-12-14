import { act, fireEvent, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { renderWithProviders } from "../../../shared/test/render-with-providers";
import { fetchStatePage } from "../api/fetch-state-page";
import { StatesUiProvider } from "../state/states-ui-provider";
import { StateList } from "./state-list";

vi.mock("../api/fetch-state-page", () => {
  return {
    fetchStatePage: vi.fn(),
  };
});

const fetchStatePageMock = vi.mocked(fetchStatePage);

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

const wyoming = {
  counties: 23,
  detail: "http://localhost:3000/api/state/Wyoming",
  population: 576851,
  state: "Wyoming",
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

function installIntersectionObserver(): void {
  class MockIntersectionObserver {
    public constructor(
      private readonly callback: IntersectionObserverCallback,
    ) {}

    public observe(): void {
      this.callback(
        [{ isIntersecting: true } as IntersectionObserverEntry],
        this as unknown as IntersectionObserver,
      );
    }

    public disconnect(): void {}

    public unobserve(): void {}

    public takeRecords(): IntersectionObserverEntry[] {
      return [];
    }
  }

  vi.stubGlobal("IntersectionObserver", MockIntersectionObserver);
}

function renderStateList(): void {
  renderWithProviders(
    <StatesUiProvider>
      <StateList />
    </StatesUiProvider>,
  );
}

describe("StateList", () => {
  beforeEach(() => {
    fetchStatePageMock.mockReset();
    installIntersectionObserver();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("shows a loading skeleton before the first page arrives", () => {
    fetchStatePageMock.mockReturnValue(new Promise(() => undefined));
    renderStateList();

    expect(screen.getByRole("status", { name: "Loading states" })).toBeTruthy();
    expect(document.querySelectorAll("[data-slot='skeleton']")).toHaveLength(5);
  });

  it("renders loaded states inside a bounded scroll area", async () => {
    fetchStatePageMock.mockResolvedValue(
      createPage([alabama, maine], 1, false),
    );
    renderStateList();

    expect(await screen.findByRole("button", { name: "Alabama" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Maine" })).toBeTruthy();
    const scrollArea = screen.getByTestId("state-list-scroll");
    expect(scrollArea.className).toContain("h-72");
    expect(scrollArea.className).toContain("overflow-y-auto");
  });

  it("shows an empty message when the first page has no states", async () => {
    fetchStatePageMock.mockResolvedValue(createPage([], 1, false));
    renderStateList();

    expect(await screen.findByText("No states found.")).toBeTruthy();
  });

  it("shows a retryable error when the first page fails", async () => {
    fetchStatePageMock.mockRejectedValueOnce(
      new Error("States are unavailable"),
    );
    fetchStatePageMock.mockResolvedValueOnce(createPage([alabama], 1, false));
    renderStateList();

    expect((await screen.findByRole("alert")).textContent).toContain(
      "States are unavailable",
    );
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));

    expect(await screen.findByRole("button", { name: "Alabama" })).toBeTruthy();
  });

  it("loads the next page when the sentinel intersects and keeps earlier rows", async () => {
    let resolveNextPage: (page: ReturnType<typeof createPage>) => void = () => {
      return undefined;
    };
    fetchStatePageMock.mockResolvedValueOnce(createPage([alabama], 1, true));
    fetchStatePageMock.mockImplementationOnce(() => {
      return new Promise((resolve) => {
        resolveNextPage = resolve;
      });
    });
    renderStateList();

    expect(await screen.findByRole("button", { name: "Alabama" })).toBeTruthy();
    expect(await screen.findByText("Loading more states")).toBeTruthy();
    resolveNextPage(createPage([wyoming], 2, false));

    expect(await screen.findByRole("button", { name: "Wyoming" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Alabama" })).toBeTruthy();
  });

  it("keeps loaded rows and offers retry when a later page fails", async () => {
    fetchStatePageMock.mockResolvedValueOnce(createPage([alabama], 1, true));
    fetchStatePageMock.mockRejectedValueOnce(new Error("Next page failed"));
    fetchStatePageMock.mockResolvedValueOnce(createPage([wyoming], 2, false));
    renderStateList();

    expect(await screen.findByText("Could not load more states")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Alabama" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Retry next page" }));

    expect(await screen.findByRole("button", { name: "Wyoming" })).toBeTruthy();
  });

  it("renders one row when the same state appears on two pages", async () => {
    fetchStatePageMock.mockResolvedValueOnce(
      createPage([alabama, maine], 1, true),
    );
    fetchStatePageMock.mockResolvedValueOnce(
      createPage([alabama, wyoming], 2, false),
    );
    renderStateList();

    expect(await screen.findByRole("button", { name: "Wyoming" })).toBeTruthy();
    expect(screen.getAllByRole("button", { name: "Alabama" })).toHaveLength(1);
  });

  it("selects a state after a single click and marks the selected row", async () => {
    fetchStatePageMock.mockResolvedValue(createPage([maine], 1, false));
    renderStateList();
    const row = await screen.findByRole("button", { name: "Maine" });

    fireEvent.click(row);
    expect(row.getAttribute("aria-selected")).toBe("false");
    await waitFor(() => {
      expect(row.getAttribute("aria-selected")).toBe("true");
    });
  });

  it("toggles the highlight indicator without selecting on a second click", async () => {
    fetchStatePageMock.mockResolvedValue(createPage([maine], 1, false));
    renderStateList();
    const row = await screen.findByRole("button", { name: /Maine/ });

    fireEvent.click(row);
    fireEvent.click(row);

    expect(row.getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByText("Highlighted")).toBeTruthy();
    expect(row.getAttribute("aria-selected")).toBe("false");
    await act(async () => {
      await new Promise((resolve) => {
        setTimeout(resolve, 300);
      });
    });
    expect(row.getAttribute("aria-selected")).toBe("false");
  });

  it("selects with Enter and highlights with Space immediately", async () => {
    fetchStatePageMock.mockResolvedValue(createPage([maine], 1, false));
    renderStateList();
    const row = await screen.findByRole("button", { name: "Maine" });

    fireEvent.keyDown(row, { key: "Enter" });
    expect(row.getAttribute("aria-selected")).toBe("true");

    fireEvent.keyDown(row, { key: " " });
    expect(row.getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByText("Highlighted")).toBeTruthy();
  });
});
