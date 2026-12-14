import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import type { DataSource, EntityManager } from "typeorm";
import type { Seeder } from "typeorm-extension";

import { parseEnvironment } from "../../core/config/environment.js";
import { createLogger } from "../../core/logging/logger.js";
import { CountyEntity } from "../entities/county.entity.js";
import { StateEntity } from "../entities/state.entity.js";
import { importStateData } from "../helpers/import-state-data.js";
import { readImportData } from "../helpers/read-import-data.js";
import { validateImportData } from "../helpers/validate-import-data.js";
import type { ImportRecord } from "../types/import-record.js";

const COUNTY_INSERT_COLUMNS = ["name", "population", "stateId"] as const;
const STATE_NAME_COLUMN = "name";
const STATE_POPULATION_COLUMN = "population";
const STATE_INSERT_COLUMNS = [
  STATE_NAME_COLUMN,
  STATE_POPULATION_COLUMN,
] as const;

type ReplaceCountiesInput = Readonly<{
  counties: ImportRecord["counties"];
  stateName: string;
}>;

type UpsertStateInput = Readonly<{
  name: string;
  population: number;
}>;

function resolveDataRoot(): string {
  return resolve(dirname(fileURLToPath(import.meta.url)), "../../../data");
}

async function upsertStateRecord(
  manager: EntityManager,
  input: UpsertStateInput,
): Promise<void> {
  await manager
    .createQueryBuilder()
    .insert()
    .into(StateEntity, [...STATE_INSERT_COLUMNS])
    .values({ name: input.name, population: input.population })
    .orUpdate([STATE_POPULATION_COLUMN], [STATE_NAME_COLUMN])
    .execute();
}

async function replaceStateCounties(
  manager: EntityManager,
  input: ReplaceCountiesInput,
): Promise<void> {
  const state = await manager.findOneByOrFail(StateEntity, {
    name: input.stateName,
  });
  await manager.delete(CountyEntity, { stateId: state.id });
  if (input.counties.length === 0) {
    return;
  }
  await manager
    .createQueryBuilder()
    .insert()
    .into(CountyEntity, [...COUNTY_INSERT_COLUMNS])
    .values(
      input.counties.map((county) => {
        return {
          name: county.name,
          population: county.population,
          stateId: state.id,
        };
      }),
    )
    .execute();
}

function createImportTransaction(manager: EntityManager): {
  replaceCounties(input: ReplaceCountiesInput): Promise<void>;
  upsertState(input: UpsertStateInput): Promise<void>;
} {
  return {
    async replaceCounties(input: ReplaceCountiesInput): Promise<void> {
      await replaceStateCounties(manager, input);
    },

    async upsertState(input: UpsertStateInput): Promise<void> {
      await upsertStateRecord(manager, input);
    },
  };
}

/**
 * Loads the packaged state JSON and upserts it through typeorm-extension.
 * Tracking stays off so each run replaces county rows without a seeds table.
 */
export class StateDataSeeder implements Seeder {
  public readonly track = false;

  /**
   * Validates every record, then writes states and counties in one transaction.
   * State population is stored as supplied and is never derived from counties.
   * @param dataSource - Initialized PostgreSQL connection.
   */
  public async run(dataSource: DataSource): Promise<void> {
    const data = await readImportData(resolveDataRoot());
    const records = validateImportData(data);
    const logLevel = parseEnvironment(process.env).logLevel;
    const logger = createLogger(logLevel);
    const summary = await importStateData({
      records,
      transaction: async (work) => {
        await dataSource.transaction(async (manager: EntityManager) => {
          await work(createImportTransaction(manager));
        });
      },
    });
    logger.info(
      { countyCount: summary.countyCount, stateCount: summary.stateCount },
      "state data imported",
    );
  }
}
