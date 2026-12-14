import { API_ROUTE_PREFIX } from "../../../core/constants/constants.ts";
import { AppError } from "../../../core/errors/app-error.ts";
import { PAGINATION_LIMITS } from "../constants/pagination-limits.ts";
import type { CountyListItemDto } from "../dtos/county-list-item.dto.ts";
import type { StateDetailDto } from "../dtos/state-detail.dto.ts";
import type { StateListItemDto } from "../dtos/state-list-item.dto.ts";
import type { StateListPageDto } from "../dtos/state-list-page.dto.ts";
import type { StatesRepository } from "../repositories/states.repository.ts";
import type { CountyRow } from "../types/county-row.ts";
import type { GetStateDetailQuery } from "../types/get-state-detail-query.ts";
import type { ListStatesQuery } from "../types/list-states-query.ts";
import type { StateListRow } from "../types/state-list-row.ts";
import { calculatePagination } from "./calculate-pagination.service.ts";
import { normalizeStateName } from "./normalize-state-name.service.ts";

const DECIMAL_DIGITS = /^[0-9]+$/u;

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
  return new URL(
    `${API_ROUTE_PREFIX.slice(1)}/state/${encodeURIComponent(stateName)}`,
    baseHref,
  ).toString();
}

function mapStateListItem(
  publicApiUrl: URL,
  item: StateListRow,
): StateListItemDto {
  return {
    counties: convertNonNegativeSafeInteger(item.countyCount),
    detail: buildStateDetailUrl(publicApiUrl, item.name),
    population: convertNonNegativeSafeInteger(item.population),
    state: item.name,
  };
}

function mapCountyListItem(county: CountyRow): CountyListItemDto {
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
  public async listStates(input: ListStatesQuery): Promise<StateListPageDto> {
    const requested = calculatePagination({
      defaultPageSize: PAGINATION_LIMITS.defaultStatePageSize,
      page: input.page,
      pageSize: input.pageSize,
      totalItems: 0,
    });
    const result = await this.repository.listStates({
      limit: requested.pageSize,
      offset: (requested.page - 1) * requested.pageSize,
    });
    const totalItems = convertNonNegativeSafeInteger(result.totalItems);
    return {
      items: result.items.map((item: StateListRow) => {
        return mapStateListItem(this.publicApiUrl, item);
      }),
      pagination: calculatePagination({
        defaultPageSize: PAGINATION_LIMITS.defaultStatePageSize,
        page: requested.page,
        pageSize: requested.pageSize,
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
  ): Promise<StateDetailDto> {
    const stateName = normalizeStateName(input.stateName);
    const requested = calculatePagination({
      defaultPageSize: PAGINATION_LIMITS.defaultCountyPageSize,
      page: input.page,
      pageSize: input.pageSize,
      totalItems: 0,
    });
    const result = await this.repository.getStateDetail({
      countyLimit: requested.pageSize,
      countyOffset: (requested.page - 1) * requested.pageSize,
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
        defaultPageSize: PAGINATION_LIMITS.defaultCountyPageSize,
        page: requested.page,
        pageSize: requested.pageSize,
        totalItems: countyCount,
      }),
      population,
      populationMatch: population === countyPopulation,
      state: result.name,
    };
  }
}
