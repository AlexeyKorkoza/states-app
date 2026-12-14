import { describe, expect, it, vi } from "vitest";

import { AppError } from "../../../core/errors/app-error.js";
import { StatesService } from "./states.service.js";

const PUBLIC_API_URL = new URL("https://api.example.com/v1");
const UNSAFE_INTEGER = "9007199254740993";

type ListStatesInput = Readonly<{
  limit: number;
  offset: number;
}>;

type StateListRow = Readonly<{
  countyCount: number | string;
  id: number;
  name: string;
  population: number | string;
}>;

type ListStatesResult = Readonly<{
  items: readonly StateListRow[];
  totalItems: number | string;
}>;

type GetStateDetailInput = Readonly<{
  countyLimit: number;
  countyOffset: number;
  stateName: string;
}>;

type StateDetailRecord = Readonly<{
  counties: readonly Readonly<{
    id: number;
    name: string;
    population: number | string;
  }>[];
  countyCount: number | string;
  countyPopulationTotal: number | string;
  id: number;
  name: string;
  population: number | string;
}>;

type RepositoryDouble = Readonly<{
  getStateDetail: (
    input: GetStateDetailInput,
  ) => Promise<StateDetailRecord | undefined>;
  listStates: (input: ListStatesInput) => Promise<ListStatesResult>;
}>;

function createService(repository: RepositoryDouble): StatesService {
  return new StatesService(repository, PUBLIC_API_URL);
}

function createRepository(overrides: {
  getStateDetail?: RepositoryDouble["getStateDetail"];
  listStates?: RepositoryDouble["listStates"];
}): RepositoryDouble {
  return {
    getStateDetail:
      overrides.getStateDetail ??
      vi.fn(() => {
        return Promise.resolve(undefined);
      }),
    listStates:
      overrides.listStates ??
      vi.fn(() => {
        return Promise.resolve({ items: [], totalItems: 0 });
      }),
  };
}

async function readRejectedAppError(
  action: () => Promise<unknown>,
): Promise<AppError> {
  try {
    await action();
  } catch (error: unknown) {
    if (error instanceof AppError) {
      return error;
    }
    throw error;
  }
  throw new Error("Expected AppError");
}

describe("StatesService", () => {
  it("maps a state page in repository order with absolute detail URLs", async () => {
    const listStates = vi.fn(() => {
      const result: ListStatesResult = {
        items: [
          {
            countyCount: "3",
            id: 2,
            name: "New York",
            population: "100",
          },
          { countyCount: "0", id: 1, name: "Alaska", population: 5 },
        ],
        totalItems: "45",
      };
      return Promise.resolve(result);
    });
    const service = createService(createRepository({ listStates }));
    const actual = await service.listStates({ page: 2, pageSize: 20 });
    expect(listStates).toHaveBeenCalledOnce();
    expect(listStates).toHaveBeenCalledWith({ limit: 20, offset: 20 });
    expect(actual).toEqual({
      items: [
        {
          counties: 3,
          detail: "https://api.example.com/v1/state/New%20York",
          population: 100,
          state: "New York",
        },
        {
          counties: 0,
          detail: "https://api.example.com/v1/state/Alaska",
          population: 5,
          state: "Alaska",
        },
      ],
      pagination: {
        hasNextPage: true,
        hasPreviousPage: true,
        page: 2,
        pageSize: 20,
        totalItems: 45,
        totalPages: 3,
      },
    });
  });

  it("uses the state list default page size of 20", async () => {
    const listStates = vi.fn(() => {
      return Promise.resolve({ items: [], totalItems: "0" });
    });
    const service = createService(createRepository({ listStates }));
    const actual = await service.listStates({});
    expect(listStates).toHaveBeenCalledWith({ limit: 20, offset: 0 });
    expect(actual.pagination).toEqual({
      hasNextPage: false,
      hasPreviousPage: false,
      page: 1,
      pageSize: 20,
      totalItems: 0,
      totalPages: 0,
    });
    expect(actual.items).toEqual([]);
  });

  it("rejects an invalid state page before querying", async () => {
    const listStates = vi.fn();
    const service = createService(createRepository({ listStates }));
    const actual = await readRejectedAppError(() => {
      return service.listStates({ page: 0 });
    });
    expect(listStates).not.toHaveBeenCalled();
    expect(actual.code).toBe("VALIDATION_ERROR");
    expect(actual.message).toBe("Page is invalid");
    expect(actual.statusCode).toBe(400);
  });

  it("rejects an unsafe aggregate string", async () => {
    const listStates = vi.fn(() => {
      const result: ListStatesResult = {
        items: [
          {
            countyCount: UNSAFE_INTEGER,
            id: 1,
            name: "California",
            population: "1",
          },
        ],
        totalItems: "1",
      };
      return Promise.resolve(result);
    });
    const service = createService(createRepository({ listStates }));
    const actual = await readRejectedAppError(() => {
      return service.listStates({});
    });
    expect(actual.code).toBe("INTERNAL_ERROR");
    expect(actual.message).toBe("Unexpected error");
    expect(actual.statusCode).toBe(500);
  });

  it("requests the normalized name and returns the stored state name", async () => {
    const getStateDetail = vi.fn(() => {
      const result: StateDetailRecord = {
        counties: [{ id: 4, name: "Albany", population: "10" }],
        countyCount: "1",
        countyPopulationTotal: "10",
        id: 2,
        name: "New York",
        population: "10",
      };
      return Promise.resolve(result);
    });
    const service = createService(createRepository({ getStateDetail }));
    const actual = await service.getStateDetail({ stateName: "new%20york" });
    expect(getStateDetail).toHaveBeenCalledWith({
      countyLimit: 50,
      countyOffset: 0,
      stateName: "new york",
    });
    expect(actual.state).toBe("New York");
    expect(actual.items).toEqual([{ name: "Albany", population: 10 }]);
  });

  it("keeps whole-state aggregates when the county page is smaller and populations match", async () => {
    const getStateDetail = vi.fn(() => {
      const result: StateDetailRecord = {
        counties: [
          { id: 11, name: "Alpine", population: 50 },
          { id: 10, name: "Alameda", population: "100" },
        ],
        countyCount: "5",
        countyPopulationTotal: "1000",
        id: 1,
        name: "California",
        population: "1000",
      };
      return Promise.resolve(result);
    });
    const service = createService(createRepository({ getStateDetail }));
    const actual = await service.getStateDetail({
      page: 1,
      pageSize: 2,
      stateName: "California",
    });
    expect(getStateDetail).toHaveBeenCalledWith({
      countyLimit: 2,
      countyOffset: 0,
      stateName: "California",
    });
    expect(actual).toEqual({
      counties: 5,
      countyPopulation: 1000,
      items: [
        { name: "Alpine", population: 50 },
        { name: "Alameda", population: 100 },
      ],
      pagination: {
        hasNextPage: true,
        hasPreviousPage: false,
        page: 1,
        pageSize: 2,
        totalItems: 5,
        totalPages: 3,
      },
      population: 1000,
      populationMatch: true,
      state: "California",
    });
  });

  it("reports a population mismatch from the whole-state county total", async () => {
    const getStateDetail = vi.fn(() => {
      const result: StateDetailRecord = {
        counties: [{ id: 1, name: "Only", population: "100" }],
        countyCount: "4",
        countyPopulationTotal: "90",
        id: 8,
        name: "Texas",
        population: 100,
      };
      return Promise.resolve(result);
    });
    const service = createService(createRepository({ getStateDetail }));
    const actual = await service.getStateDetail({
      page: 3,
      pageSize: 50,
      stateName: "Texas",
    });
    expect(getStateDetail).toHaveBeenCalledWith({
      countyLimit: 50,
      countyOffset: 100,
      stateName: "Texas",
    });
    expect(actual.counties).toBe(4);
    expect(actual.countyPopulation).toBe(90);
    expect(actual.population).toBe(100);
    expect(actual.populationMatch).toBe(false);
    expect(actual.items).toEqual([{ name: "Only", population: 100 }]);
  });

  it("maps an unknown state to not found", async () => {
    const getStateDetail = vi.fn(() => {
      return Promise.resolve(undefined);
    });
    const service = createService(createRepository({ getStateDetail }));
    const actual = await readRejectedAppError(() => {
      return service.getStateDetail({ stateName: "Missing" });
    });
    expect(getStateDetail).toHaveBeenCalledOnce();
    expect(actual.code).toBe("NOT_FOUND");
    expect(actual.message).toBe("State not found");
    expect(actual.statusCode).toBe(404);
  });

  it("rejects an invalid state name before querying", async () => {
    const getStateDetail = vi.fn();
    const service = createService(createRepository({ getStateDetail }));
    const actual = await readRejectedAppError(() => {
      return service.getStateDetail({ stateName: "%" });
    });
    expect(getStateDetail).not.toHaveBeenCalled();
    expect(actual.code).toBe("VALIDATION_ERROR");
    expect(actual.message).toBe("State name is invalid");
    expect(actual.statusCode).toBe(400);
  });

  it("rejects an invalid county page before querying an unknown state", async () => {
    const getStateDetail = vi.fn(() => {
      return Promise.resolve(undefined);
    });
    const service = createService(createRepository({ getStateDetail }));
    const actual = await readRejectedAppError(() => {
      return service.getStateDetail({ page: 0, stateName: "Missing" });
    });
    expect(getStateDetail).not.toHaveBeenCalled();
    expect(actual.code).toBe("VALIDATION_ERROR");
    expect(actual.message).toBe("Page is invalid");
    expect(actual.statusCode).toBe(400);
  });
});
