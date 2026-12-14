import {
  keepPreviousData,
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ReactElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { requestJson } from "../../../shared/api/api-client";
import { StatesUiProvider } from "../state/states-ui-provider";
import { useStatesUi } from "../state/use-states-ui";
import { StateDetailPanel } from "./state-detail-panel";

vi.mock("../../../shared/api/api-client", () => {
  return {
    requestJson: vi.fn(),
  };
});

const requestJsonMock = vi.mocked(requestJson);

const ALABAMA_URL = "http://localhost:3000/api/state/Alabama";
const MAINE_URL = "http://localhost:3000/api/state/Maine";

const populationFormatter = new Intl.NumberFormat(undefined, {
  maximumFractionDigits: 0,
});

type DetailPageInput = Readonly<{
  counties: number;
  countyPopulation: number;
  hasNextPage: boolean;
  items: readonly { name: string; population: number }[];
  page: number;
  population: number;
  populationMatch: boolean;
  state: string;
}>;

function createDetailPage(input: DetailPageInput) {
  return {
    counties: input.counties,
    countyPopulation: input.countyPopulation,
    items: [...input.items],
    pagination: {
      hasNextPage: input.hasNextPage,
      hasPreviousPage: input.page > 1,
      page: input.page,
      pageSize: 50,
      totalItems: input.items.length,
      totalPages: input.hasNextPage ? input.page + 1 : input.page,
    },
    population: input.population,
    populationMatch: input.populationMatch,
    state: input.state,
  };
}

const alabamaPage = createDetailPage({
  counties: 67,
  countyPopulation: 5_024_279,
  hasNextPage: false,
  items: [{ name: "Autauga", population: 58_805 }],
  page: 1,
  population: 5_024_279,
  populationMatch: true,
  state: "Alabama",
});

const mismatchPage = createDetailPage({
  counties: 1,
  countyPopulation: 900,
  hasNextPage: false,
  items: [{ name: "Example", population: 900 }],
  page: 1,
  population: 1_000,
  populationMatch: false,
  state: "Example State",
});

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

function DetailSelectionControls(): ReactElement {
  const statesUi = useStatesUi();

  return (
    <>
      <button
        onClick={(): void => {
          statesUi.select(ALABAMA_URL);
        }}
        type="button"
      >
        Select Alabama
      </button>
      <button
        onClick={(): void => {
          statesUi.select(MAINE_URL);
        }}
        type="button"
      >
        Select Maine
      </button>
      <button
        onClick={(): void => {
          statesUi.select("http://localhost:3000/api/state/Example");
        }}
        type="button"
      >
        Select Example
      </button>
    </>
  );
}

function renderPanel(): void {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        placeholderData: keepPreviousData,
        retry: false,
      },
    },
  });
  render(
    <QueryClientProvider client={queryClient}>
      <StatesUiProvider>
        <StateDetailPanel />
        <DetailSelectionControls />
      </StatesUiProvider>
    </QueryClientProvider>,
  );
}

describe("StateDetailPanel", () => {
  beforeEach(() => {
    requestJsonMock.mockReset();
    installIntersectionObserver();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("asks for a selection before a state is chosen", () => {
    renderPanel();

    expect(
      screen.getByText("Select a state to see its population and counties."),
    ).toBeTruthy();
    expect(requestJsonMock).not.toHaveBeenCalled();
  });

  it("shows a loading skeleton before the first county page arrives", () => {
    requestJsonMock.mockReturnValue(new Promise(() => undefined));
    renderPanel();
    fireEvent.click(screen.getByRole("button", { name: "Select Alabama" }));

    expect(
      screen.getByRole("status", { name: "Loading state details" }),
    ).toBeTruthy();
  });

  it("requests the first county page from the selected detail URL", async () => {
    requestJsonMock.mockResolvedValue(alabamaPage);
    renderPanel();
    fireEvent.click(screen.getByRole("button", { name: "Select Alabama" }));

    expect(
      await screen.findByRole("heading", { name: "Alabama" }),
    ).toBeTruthy();
    expect(requestJsonMock).toHaveBeenCalledWith(
      expect.objectContaining({
        path: `${ALABAMA_URL}?page=1&pageSize=50`,
      }),
    );
  });

  it("shows the state population, county count, and whole-state county total", async () => {
    requestJsonMock.mockResolvedValue(alabamaPage);
    renderPanel();
    fireEvent.click(screen.getByRole("button", { name: "Select Alabama" }));

    expect(
      (await screen.findByText(/State population/, { selector: "p" }))
        .textContent,
    ).toContain(populationFormatter.format(5_024_279));
    expect(
      screen.getByText(/Counties/, { selector: "p" }).textContent,
    ).toContain(populationFormatter.format(67));
    expect(
      screen.getByText(/County population/, { selector: "p" }).textContent,
    ).toContain(populationFormatter.format(5_024_279));
  });

  it("shows a matching population status with text, an icon, and color", async () => {
    requestJsonMock.mockResolvedValue(alabamaPage);
    renderPanel();
    fireEvent.click(screen.getByRole("button", { name: "Select Alabama" }));

    const status = await screen.findByRole("status", {
      name: "Populations match",
    });
    expect(status.querySelector("svg")).toBeTruthy();
    expect(status.className).toContain("text-emerald-700");
  });

  it("shows a mismatching population status with text, an icon, and color", async () => {
    requestJsonMock.mockResolvedValue(mismatchPage);
    renderPanel();
    fireEvent.click(screen.getByRole("button", { name: "Select Example" }));

    const status = await screen.findByRole("status", {
      name: "Populations do not match",
    });
    expect(status.querySelector("svg")).toBeTruthy();
    expect(status.className).toContain("text-destructive");
  });

  it("renders county rows from the loaded page", async () => {
    requestJsonMock.mockResolvedValue(alabamaPage);
    renderPanel();
    fireEvent.click(screen.getByRole("button", { name: "Select Alabama" }));

    const row = (await screen.findByText("Autauga")).closest("li");
    expect(row?.textContent).toContain(populationFormatter.format(58_805));
  });

  it("loads the next county page and keeps earlier rows", async () => {
    let resolveNextPage: (
      page: ReturnType<typeof createDetailPage>,
    ) => void = () => {
      return undefined;
    };
    requestJsonMock.mockResolvedValueOnce(
      createDetailPage({
        counties: 67,
        countyPopulation: 5_024_279,
        hasNextPage: true,
        items: [{ name: "Autauga", population: 58_805 }],
        page: 1,
        population: 5_024_279,
        populationMatch: true,
        state: "Alabama",
      }),
    );
    requestJsonMock.mockImplementationOnce(() => {
      return new Promise((resolve) => {
        resolveNextPage = resolve;
      });
    });
    renderPanel();
    fireEvent.click(screen.getByRole("button", { name: "Select Alabama" }));

    expect(await screen.findByText("Autauga")).toBeTruthy();
    expect(await screen.findByText("Loading more counties")).toBeTruthy();
    expect(requestJsonMock).toHaveBeenLastCalledWith(
      expect.objectContaining({
        path: `${ALABAMA_URL}?page=2&pageSize=50`,
      }),
    );
    resolveNextPage(
      createDetailPage({
        counties: 67,
        countyPopulation: 5_024_279,
        hasNextPage: false,
        items: [{ name: "Baldwin", population: 231_767 }],
        page: 2,
        population: 5_024_279,
        populationMatch: true,
        state: "Alabama",
      }),
    );

    expect(await screen.findByText("Baldwin")).toBeTruthy();
    expect(screen.getByText("Autauga")).toBeTruthy();
  });

  it("keeps loaded counties and offers retry when a later page fails", async () => {
    requestJsonMock.mockResolvedValueOnce(
      createDetailPage({
        counties: 67,
        countyPopulation: 5_024_279,
        hasNextPage: true,
        items: [{ name: "Autauga", population: 58_805 }],
        page: 1,
        population: 5_024_279,
        populationMatch: true,
        state: "Alabama",
      }),
    );
    requestJsonMock.mockRejectedValueOnce(new Error("Next page failed"));
    requestJsonMock.mockResolvedValueOnce(
      createDetailPage({
        counties: 67,
        countyPopulation: 5_024_279,
        hasNextPage: false,
        items: [{ name: "Baldwin", population: 231_767 }],
        page: 2,
        population: 5_024_279,
        populationMatch: true,
        state: "Alabama",
      }),
    );
    renderPanel();
    fireEvent.click(screen.getByRole("button", { name: "Select Alabama" }));

    expect(
      await screen.findByText("Could not load more counties"),
    ).toBeTruthy();
    expect(screen.getByText("Autauga")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Retry next page" }));

    expect(await screen.findByText("Baldwin")).toBeTruthy();
  });

  it("shows a retryable error when the first county page fails", async () => {
    requestJsonMock.mockRejectedValueOnce(
      new Error("Counties are unavailable"),
    );
    requestJsonMock.mockResolvedValueOnce(alabamaPage);
    renderPanel();
    fireEvent.click(screen.getByRole("button", { name: "Select Alabama" }));

    expect((await screen.findByRole("alert")).textContent).toContain(
      "Counties are unavailable",
    );
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));

    expect(
      await screen.findByRole("heading", { name: "Alabama" }),
    ).toBeTruthy();
  });

  it("ignores the previous state while the next detail request is in flight", async () => {
    requestJsonMock.mockResolvedValueOnce(alabamaPage);
    let resolveMaine: (
      page: ReturnType<typeof createDetailPage>,
    ) => void = () => {
      return undefined;
    };
    requestJsonMock.mockImplementationOnce(() => {
      return new Promise((resolve) => {
        resolveMaine = resolve;
      });
    });
    renderPanel();
    fireEvent.click(screen.getByRole("button", { name: "Select Alabama" }));
    expect(await screen.findByText(/Autauga/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Select Maine" }));

    await waitFor(() => {
      expect(screen.queryByText(/Autauga/)).toBeNull();
    });
    expect(
      screen.getByRole("status", { name: "Loading state details" }),
    ).toBeTruthy();
    resolveMaine(
      createDetailPage({
        counties: 16,
        countyPopulation: 1_362_359,
        hasNextPage: false,
        items: [{ name: "Cumberland", population: 303_069 }],
        page: 1,
        population: 1_362_359,
        populationMatch: true,
        state: "Maine",
      }),
    );

    expect(await screen.findByRole("heading", { name: "Maine" })).toBeTruthy();
    expect(screen.queryByText(/Autauga/)).toBeNull();
  });

  it("renders one row when the same county appears on two pages", async () => {
    requestJsonMock.mockResolvedValueOnce(
      createDetailPage({
        counties: 67,
        countyPopulation: 5_024_279,
        hasNextPage: true,
        items: [
          { name: "Autauga", population: 58_805 },
          { name: "Baldwin", population: 231_767 },
        ],
        page: 1,
        population: 5_024_279,
        populationMatch: true,
        state: "Alabama",
      }),
    );
    requestJsonMock.mockResolvedValueOnce(
      createDetailPage({
        counties: 67,
        countyPopulation: 5_024_279,
        hasNextPage: false,
        items: [
          { name: "Autauga", population: 58_805 },
          { name: "Barbour", population: 25_223 },
        ],
        page: 2,
        population: 5_024_279,
        populationMatch: true,
        state: "Alabama",
      }),
    );
    renderPanel();
    fireEvent.click(screen.getByRole("button", { name: "Select Alabama" }));

    expect(await screen.findByText("Barbour")).toBeTruthy();
    expect(screen.getAllByText("Autauga")).toHaveLength(1);
  });
});
