import type { DataSource } from "typeorm";

import type { ReadinessProbe } from "./readiness-probe.ts";

const CONNECTIVITY_SQL = "SELECT 1";
const REQUIRED_STATE_DATA_SQL =
  "SELECT EXISTS (SELECT 1 FROM states) AS has_required_state_data";

type ExistsRow = Readonly<{
  has_required_state_data: boolean | number | string | null;
}>;

type ReadinessReport = Awaited<ReturnType<ReadinessProbe["checkReadiness"]>>;

function isExistsRow(value: unknown): value is ExistsRow {
  return (
    typeof value === "object" &&
    value !== null &&
    "has_required_state_data" in value
  );
}

function readExistsFlag(value: boolean | number | string | null): boolean {
  return (
    value === true ||
    value === 1 ||
    value === "1" ||
    value === "t" ||
    value === "true"
  );
}

function readRequiredStateData(rows: unknown): boolean {
  if (!Array.isArray(rows)) {
    return false;
  }
  const row: unknown = rows[0];
  if (!isExistsRow(row)) {
    return false;
  }
  return readExistsFlag(row.has_required_state_data);
}

/**
 * Checks PostgreSQL and whether the states table contains required rows.
 */
export class TypeormReadinessProbe implements ReadinessProbe {
  /**
   * Creates a probe over an existing data source.
   * @param dataSource - Data source whose connection is managed by the caller.
   */
  public constructor(private readonly dataSource: DataSource) {}

  /**
   * Reports connectivity and whether at least one state row exists.
   * A failed connection is reported as unreachable instead of thrown.
   * @returns The readiness report.
   */
  public async checkReadiness(): Promise<ReadinessReport> {
    if (!this.dataSource.isInitialized) {
      return { hasRequiredStateData: false, isDatabaseReachable: false };
    }
    try {
      await this.dataSource.query(CONNECTIVITY_SQL);
    } catch {
      return { hasRequiredStateData: false, isDatabaseReachable: false };
    }
    try {
      const rows: unknown = await this.dataSource.query(
        REQUIRED_STATE_DATA_SQL,
      );
      return {
        hasRequiredStateData: readRequiredStateData(rows),
        isDatabaseReachable: true,
      };
    } catch {
      return { hasRequiredStateData: false, isDatabaseReachable: true };
    }
  }
}
