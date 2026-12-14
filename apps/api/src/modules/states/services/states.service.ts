import { AppError } from "../../../core/errors/app-error.js";
import type { CountyListItem } from "../models/county-list-item.js";
import type { StateDetail } from "../models/state-detail.js";
import type { StateListItem } from "../models/state-list-item.js";
import type { StateListPage } from "../models/state-list-page.js";
import type { StatesRepository } from "../repositories/states.repository.js";
import { calculatePagination } from "./calculate-pagination.js";
import { normalizeStateName } from "./normalize-state-name.js";

const COUNTY_DEFAULT_PAGE_SIZE = 50;
const DECIMAL_DIGITS = /^[0-9]+$/u;
const STATE_LIST_DEFAULT_PAGE_SIZE = 20;

type ListStatesQuery = Readonly<{
  page?: number;
  pageSize?: number;
}>;

type GetStateDetailQuery = Readonly<{
  page?: number;
  pageSize?: number;
  stateName: string;
}>;

type StateListResult = Awaited<ReturnType<StatesRepository["listStates"]>>;

type StateListRow = StateListResult["items"][number];

type StateDetailRecord = NonNullable<
  Awaited<ReturnType<StatesRepository["getStateDetail"]>>
>;

type ResolvedPage = Readonly<{
  page: number;
  pageSize: number;
}>;

function throwUnexpectedError(): never {
  throw new AppError({
    code: "INTERNAL_ERROR",
    message: "Unexpected error",
    statusCode: 500,
  });
}

function convertNonNegativeSafeInteger(value: number | string): number {
  if (typeof value === "number") {
    if (!Number.isSafeInteger(value) || value < 0) {
      throwUnexpectedError();
    }
    return value;
  }
  if (!DECIMAL_DIGITS.test(value)) {
    throwUnexpectedError();
  }
  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed)) {
    throwUnexpectedError();
  }
  return parsed;
}

function buildStateDetailUrl(publicApiUrl: URL, stateName: string): string {
  const baseHref = publicApiUrl.href.endsWith("/")
    ? publicApiUrl.href
    : `${publicApiUrl.href}/`;
  return new URL(`state/${encodeURIComponent(stateName)}`, baseHref).toString();
}

function buildOptionalPage(input: { page?: number; pageSize?: number }): {
  page?: number;
  pageSize?: number;
} {
  const pageInput: { page?: number; pageSize?: number } = {};
  if (input.page !== undefined) {
    pageInput.page = input.page;
  }
  if (input.pageSize !== undefined) {
    pageInput.pageSize = input.pageSize;
  }
  return pageInput;
}

function resolvePage(input: {
  defaultPageSize: number;
  page?: number;
  pageSize?: number;
}): ResolvedPage {
  const pagination = calculatePagination({
    defaultPageSize: input.defaultPageSize,
    totalItems: 0,
    ...buildOptionalPage(input),
  });
  return {
    page: pagination.page,
    pageSize: pagination.pageSize,
  };
}

function mapStateListItem(
  publicApiUrl: URL,
  item: StateListRow,
): StateListItem {
  return {
    counties: convertNonNegativeSafeInteger(item.countyCount),
    detail: buildStateDetailUrl(publicApiUrl, item.name),
    population: convertNonNegativeSafeInteger(item.population),
    state: item.name,
  };
}

function mapCountyListItem(
  county: StateDetailRecord["counties"][number],
): CountyListItem {
  return {
    name: county.name,
    population: convertNonNegativeSafeInteger(county.population),
  };
}

/**
 * Maps repository state reads into paginated API records.
 */
export class StatesService {
  /**
   * Creates a state service.
   * @param repository - State read port.
   * @param publicApiUrl - Absolute public API base, including any path prefix.
   */
  public constructor(
    private readonly repository: StatesRepository,
    private readonly publicApiUrl: URL,
  ) {}

  /**
   * Returns one page of states with absolute detail URLs.
   * @param input - Optional page and page size. The default page size is 20.
   * @returns The state page and its pagination metadata.
   */
  public async listStates(input: ListStatesQuery): Promise<StateListPage> {
    const page = resolvePage({
      defaultPageSize: STATE_LIST_DEFAULT_PAGE_SIZE,
      ...buildOptionalPage(input),
    });
    const result = await this.repository.listStates({
      limit: page.pageSize,
      offset: (page.page - 1) * page.pageSize,
    });
    const totalItems = convertNonNegativeSafeInteger(result.totalItems);
    return {
      items: result.items.map((item: StateListRow) => {
        return mapStateListItem(this.publicApiUrl, item);
      }),
      pagination: calculatePagination({
        defaultPageSize: STATE_LIST_DEFAULT_PAGE_SIZE,
        page: page.page,
        pageSize: page.pageSize,
        totalItems,
      }),
    };
  }

  /**
   * Returns one state, whole-state county totals, and one county page.
   * @param input - State path value plus an optional county page and page size.
   * @returns The state detail. The default county page size is 50.
   */
  public async getStateDetail(
    input: GetStateDetailQuery,
  ): Promise<StateDetail> {
    const stateName = normalizeStateName(input.stateName);
    const page = resolvePage({
      defaultPageSize: COUNTY_DEFAULT_PAGE_SIZE,
      ...buildOptionalPage(input),
    });
    const result = await this.repository.getStateDetail({
      countyLimit: page.pageSize,
      countyOffset: (page.page - 1) * page.pageSize,
      stateName,
    });
    if (result === undefined) {
      throw new AppError({
        code: "NOT_FOUND",
        message: "State not found",
        statusCode: 404,
      });
    }
    const countyCount = convertNonNegativeSafeInteger(result.countyCount);
    const countyPopulation = convertNonNegativeSafeInteger(
      result.countyPopulationTotal,
    );
    const population = convertNonNegativeSafeInteger(result.population);
    return {
      counties: countyCount,
      countyPopulation,
      items: result.counties.map(mapCountyListItem),
      pagination: calculatePagination({
        defaultPageSize: COUNTY_DEFAULT_PAGE_SIZE,
        page: page.page,
        pageSize: page.pageSize,
        totalItems: countyCount,
      }),
      population,
      populationMatch: population === countyPopulation,
      state: result.name,
    };
  }
}
