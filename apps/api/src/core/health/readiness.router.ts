import { Router } from "express";

import type { ReadinessProbe } from "./readiness-probe.ts";

type ReadinessReport = Awaited<ReturnType<ReadinessProbe["checkReadiness"]>>;

type UnavailableReason = "database" | "state_data";

function resolveUnavailableReason(report: ReadinessReport): UnavailableReason {
  if (report.isDatabaseReachable) {
    return "state_data";
  }
  return "database";
}

/**
 * Creates the readiness route.
 * The process is ready only when PostgreSQL is reachable and state rows exist.
 * @param probe - Connectivity and required-data check.
 * @returns A router mounted at `/ready`.
 */
export function createReadinessRouter(probe: ReadinessProbe): Router {
  const router = Router();
  router.get("/ready", async (_request, response) => {
    try {
      const report = await probe.checkReadiness();
      if (!report.isDatabaseReachable || !report.hasRequiredStateData) {
        response.status(503).json({
          reason: resolveUnavailableReason(report),
          status: "unavailable",
        });
        return;
      }
      response.status(200).json({ status: "ok" });
    } catch {
      response.status(503).json({
        reason: "database",
        status: "unavailable",
      });
    }
  });
  return router;
}
