import { describe, expect, it } from "vitest";

import type { ImportRecord } from "../types/import-record.js";
import { importStateData } from "./import-state-data.js";

type RecordedCall =
  | Readonly<{
      kind: "replace";
      names: readonly string[];
      populations: readonly number[];
      stateName: string;
    }>
  | Readonly<{
      kind: "upsert";
      population: number;
      stateName: string;
    }>;

function createRecords(): readonly ImportRecord[] {
  return [
    {
      counties: [
        { name: "Alpha County", population: 10 },
        { name: "Beta County", population: 15 },
      ],
      declaredCountyCount: 2,
      name: "Example",
      population: 100,
    },
    {
      counties: [{ name: "Gamma County", population: 7 }],
      declaredCountyCount: 1,
      name: "Other",
      population: 7,
    },
  ];
}

async function importRecords(): Promise<{
  calls: readonly RecordedCall[];
  summary: Awaited<ReturnType<typeof importStateData>>;
  transactionCount: number;
}> {
  const calls: RecordedCall[] = [];
  let transactionCount = 0;
  const summary = await importStateData({
    records: createRecords(),
    transaction: async (work) => {
      transactionCount += 1;
      await work({
        async replaceCounties(input) {
          calls.push({
            kind: "replace",
            names: input.counties.map((county) => county.name),
            populations: input.counties.map((county) => county.population),
            stateName: input.stateName,
          });
        },

        async upsertState(input) {
          calls.push({
            kind: "upsert",
            population: input.population,
            stateName: input.name,
          });
        },
      });
    },
  });
  return { calls, summary, transactionCount };
}

describe("importStateData", () => {
  it("writes every state inside one transaction", async () => {
    const imported = await importRecords();
    expect(imported.transactionCount).toBe(1);
    expect(imported.calls.map((call) => call.kind)).toEqual([
      "upsert",
      "replace",
      "upsert",
      "replace",
    ]);
  });

  it("upserts the recorded state population when the county total differs", async () => {
    const imported = await importRecords();
    expect(imported.calls).toContainEqual({
      kind: "upsert",
      population: 100,
      stateName: "Example",
    });
  });

  it("replaces each state's counties with the supplied rows", async () => {
    const imported = await importRecords();
    expect(imported.calls).toContainEqual({
      kind: "replace",
      names: ["Alpha County", "Beta County"],
      populations: [10, 15],
      stateName: "Example",
    });
    expect(imported.calls).toContainEqual({
      kind: "replace",
      names: ["Gamma County"],
      populations: [7],
      stateName: "Other",
    });
  });

  it("returns state and county counts for the whole import", async () => {
    const imported = await importRecords();
    expect(imported.summary).toEqual({
      countyCount: 3,
      stateCount: 2,
    });
  });

  it("propagates a write failure so the transaction can roll back", async () => {
    const failure = new Error("upsert failed");
    const calls: string[] = [];
    await expect(
      importStateData({
        records: createRecords(),
        transaction: async (work) => {
          await work({
            async replaceCounties(input) {
              calls.push(input.stateName);
            },

            async upsertState() {
              throw failure;
            },
          });
        },
      }),
    ).rejects.toBe(failure);
    expect(calls).toEqual([]);
  });

  it("propagates a transaction failure", async () => {
    const failure = new Error("rolled back");
    await expect(
      importStateData({
        records: createRecords(),
        transaction: async () => {
          throw failure;
        },
      }),
    ).rejects.toBe(failure);
  });
});
