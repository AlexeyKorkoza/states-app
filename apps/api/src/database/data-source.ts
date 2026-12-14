import { DataSource, type DataSourceOptions } from "typeorm";
import type { SeederOptions } from "typeorm-extension";

import { parseEnvironment } from "../core/config/environment.ts";
import { CountyEntity } from "./entities/county.entity.ts";
import { StateEntity } from "./entities/state.entity.ts";
import { CreateStateTables1765656000000 } from "./migrations/1765656000000-create-state-tables.ts";
import { StateDataSeeder } from "./seed/state-data.seeder.ts";

const environment = parseEnvironment(process.env);

const dataSourceOptions: DataSourceOptions & SeederOptions = {
  type: "postgres",
  url: environment.databaseUrl,
  schema: "public",
  entities: [StateEntity, CountyEntity],
  migrations: [CreateStateTables1765656000000],
  seeds: [StateDataSeeder],
  seedTracking: false,
  synchronize: false,
};

/**
 * PostgreSQL connection configured only from the validated environment.
 * Schema synchronization stays disabled. StateDataSeeder loads the packaged JSON.
 */
export const dataSource = new DataSource(dataSourceOptions);
