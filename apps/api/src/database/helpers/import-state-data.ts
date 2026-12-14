import type { ImportRecord } from "../types/import-record.ts";

type ReplaceCountiesInput = Readonly<{
  counties: ImportRecord["counties"];
  stateName: string;
}>;

type UpsertStateInput = Readonly<{
  name: string;
  population: number;
}>;

type ImportTransaction = Readonly<{
  replaceCounties(input: ReplaceCountiesInput): Promise<void>;
  upsertState(input: UpsertStateInput): Promise<void>;
}>;

type ImportStateDataInput = Readonly<{
  records: readonly ImportRecord[];
  transaction(work: (port: ImportTransaction) => Promise<void>): Promise<void>;
}>;

type ImportSummary = Readonly<{
  countyCount: number;
  stateCount: number;
}>;

function countCounties(records: readonly ImportRecord[]): number {
  return records.reduce((total: number, record: ImportRecord) => {
    return total + record.counties.length;
  }, 0);
}

async function writeRecords(
  port: ImportTransaction,
  records: readonly ImportRecord[],
): Promise<void> {
  for (const record of records) {
    await port.upsertState({
      name: record.name,
      population: record.population,
    });
    await port.replaceCounties({
      counties: record.counties,
      stateName: record.name,
    });
  }
}

/**
 * Upserts each state and replaces its counties inside one transaction.
 * State population is stored as supplied and is never derived from counties.
 * @param input - Validated records and the transaction boundary.
 * @returns Counts of imported states and counties.
 */
export async function importStateData(
  input: ImportStateDataInput,
): Promise<ImportSummary> {
  await input.transaction(async (port: ImportTransaction) => {
    await writeRecords(port, input.records);
  });
  return {
    countyCount: countCounties(input.records),
    stateCount: input.records.length,
  };
}
