import { Router } from "express";
import type { DataSource } from "typeorm";

import { StatesController } from "./controllers/states.controller.ts";
import { TypeormStatesRepository } from "./repositories/typeorm-states.repository.ts";
import { createStatesRouter } from "./routers/states.router.ts";
import { StatesService } from "./services/states.service.ts";

type StatesModuleDependencies = Readonly<{
  dataSource: DataSource;
  publicApiUrl: URL;
}>;

/**
 * Wires the state repository, service, controller, and router.
 * @param dependencies - Database connection and the public API base URL.
 * @returns The state HTTP router.
 */
export function createStatesModule(
  dependencies: StatesModuleDependencies,
): Router {
  const repository = new TypeormStatesRepository(dependencies.dataSource);
  const service = new StatesService(repository, dependencies.publicApiUrl);
  const controller = new StatesController(service);
  return createStatesRouter(controller);
}
