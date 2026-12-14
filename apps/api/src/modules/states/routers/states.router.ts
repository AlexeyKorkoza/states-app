import { Router } from "express";

import type { StatesController } from "../controllers/states.controller.ts";

/**
 * Registers the state collection and state detail routes.
 * @param controller - HTTP adapter for state list and detail.
 * @returns A router for `GET /api/states` and `GET /api/state/:stateName`.
 */
export function createStatesRouter(controller: StatesController): Router {
  const router = Router();
  router.get("/states", (request, response, next) => {
    return controller.listStates(request, response, next);
  });
  router.get("/state/:stateName", (request, response, next) => {
    return controller.getStateDetail(request, response, next);
  });
  return router;
}
