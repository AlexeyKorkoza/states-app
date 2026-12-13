import { DataSource } from "typeorm";

import { parseEnvironment } from "../core/config/environment.js";
import { CountyEntity } from "./entities/county.entity.js";
import { StateEntity } from "./entities/state.entity.js";
import { CreateStateTables1765656000000 } from "./migrations/1765656000000-create-state-tables.js";

const environment = parseEnvironment(process.env);

/**
 * PostgreSQL connection configured only from the validated environment.
 * Schema synchronization stays disabled.
 */
export const dataSource = new DataSource({
  type: "postgres",
  url: environment.databaseUrl,
  schema: "public",
  entities: [StateEntity, CountyEntity],
  migrations: [CreateStateTables1765656000000],
  synchronize: false,
});
