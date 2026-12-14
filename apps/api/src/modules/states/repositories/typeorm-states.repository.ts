import type { DataSource } from "typeorm";

import { AppError } from "../../../core/errors/app-error.js";
import { CountyEntity } from "../../../database/entities/county.entity.js";
import { StateEntity } from "../../../database/entities/state.entity.js";
import type { StatesRepository } from "./states.repository.js";

type ListStatesInput = Parameters<StatesRepository["listStates"]>[0];

type ListStatesResult = Awaited<ReturnType<StatesRepository["listStates"]>>;

type StateListRow = ListStatesResult["items"][number];

type GetStateDetailInput = Parameters<StatesRepository["getStateDetail"]>[0];

type StateDetailRecord = NonNullable<
  Awaited<ReturnType<StatesRepository["getStateDetail"]>>
>;

type CountyRow = StateDetailRecord["counties"][number];

type CountyAggregates = Readonly<{
  countyCount: number | string;
  countyPopulationTotal: number | string;
}>;

type CountyPageInput = Readonly<{
  countyLimit: number;
  countyOffset: number;
  stateId: number;
}>;

function throwUnexpectedError(): never {
  throw new AppError({
    code: "INTERNAL_ERROR",
    message: "Unexpected error",
    statusCode: 500,
  });
}

function readAggregate(
  value: number | string | null | undefined,
): number | string {
  if (typeof value !== "number" && typeof value !== "string") {
    throwUnexpectedError();
  }
  return value;
}

/**
 * TypeORM implementation of paginated state and county reads.
 */
export class TypeormStatesRepository implements StatesRepository {
  /**
   * Creates a repository over an existing data source.
   * @param dataSource - Data source whose connection is managed by the caller.
   */
  public constructor(private readonly dataSource: DataSource) {}

  /**
   * Lists one page of states with each state's county count.
   * @param input - Limit and offset for the state page.
   * @returns The page rows and the total number of states.
   */
  public async listStates(input: ListStatesInput): Promise<ListStatesResult> {
    const items = await this.queryStatePage(input);
    const totalItems = await this.queryStateTotal();
    return { items, totalItems };
  }

  /**
   * Loads one state, whole-state county aggregates, and one county page.
   * @param input - Normalized state name and the county page window.
   * @returns The matching state, or undefined when none exists.
   */
  public async getStateDetail(
    input: GetStateDetailInput,
  ): Promise<StateDetailRecord | undefined> {
    const state = await this.findStateByName(input.stateName);
    if (state === null) {
      return undefined;
    }
    const aggregates = await this.queryCountyAggregates(state.id);
    const counties = await this.queryCountyPage({
      countyLimit: input.countyLimit,
      countyOffset: input.countyOffset,
      stateId: state.id,
    });
    return {
      counties,
      countyCount: aggregates.countyCount,
      countyPopulationTotal: aggregates.countyPopulationTotal,
      id: state.id,
      name: state.name,
      population: state.population,
    };
  }

  private async queryStatePage(
    input: ListStatesInput,
  ): Promise<readonly StateListRow[]> {
    return this.dataSource
      .getRepository(StateEntity)
      .createQueryBuilder("state")
      .leftJoin("state.counties", "county")
      .select("state.id", "id")
      .addSelect("state.name", "name")
      .addSelect("state.population", "population")
      .addSelect("COUNT(county.id)", "countyCount")
      .groupBy("state.id")
      .orderBy("state.name", "ASC")
      .addOrderBy("state.id", "ASC")
      .limit(input.limit)
      .offset(input.offset)
      .getRawMany<StateListRow>();
  }

  private async queryStateTotal(): Promise<number | string> {
    const row = await this.dataSource
      .getRepository(StateEntity)
      .createQueryBuilder("state")
      .select("COUNT(state.id)", "totalItems")
      .getRawOne<{ totalItems?: number | string | null }>();
    return readAggregate(row?.totalItems);
  }

  private async findStateByName(
    stateName: string,
  ): Promise<StateEntity | null> {
    return this.dataSource
      .getRepository(StateEntity)
      .createQueryBuilder("state")
      .select(["state.id", "state.name", "state.population"])
      .where("LOWER(state.name) = LOWER(:stateName)", { stateName })
      .orderBy("state.name", "ASC")
      .addOrderBy("state.id", "ASC")
      .getOne();
  }

  private async queryCountyAggregates(
    stateId: number,
  ): Promise<CountyAggregates> {
    const row = await this.dataSource
      .getRepository(CountyEntity)
      .createQueryBuilder("county")
      .select("COUNT(county.id)", "countyCount")
      .addSelect("COALESCE(SUM(county.population), 0)", "countyPopulationTotal")
      .where("county.stateId = :stateId", { stateId })
      .getRawOne<{
        countyCount?: number | string | null;
        countyPopulationTotal?: number | string | null;
      }>();
    return {
      countyCount: readAggregate(row?.countyCount),
      countyPopulationTotal: readAggregate(row?.countyPopulationTotal),
    };
  }

  private async queryCountyPage(
    input: CountyPageInput,
  ): Promise<readonly CountyRow[]> {
    return this.dataSource
      .getRepository(CountyEntity)
      .createQueryBuilder("county")
      .select("county.id", "id")
      .addSelect("county.name", "name")
      .addSelect("county.population", "population")
      .where("county.stateId = :stateId", { stateId: input.stateId })
      .orderBy("county.name", "ASC")
      .addOrderBy("county.id", "ASC")
      .limit(input.countyLimit)
      .offset(input.countyOffset)
      .getRawMany<CountyRow>();
  }
}
