import { Router } from "express";

/**
 * Creates the process liveness route. This route does not access a database.
 * @returns A router mounted at `/health`.
 */
export function createHealthRouter(): Router {
  const router = Router();
  router.get("/health", (_request, response) => {
    response.status(200).json({ status: "ok" });
  });
  return router;
}
