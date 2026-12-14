import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import type { ImportRecord } from "../types/import-record.js";
import { readImportData } from "./read-import-data.js";

const temporaryRoots: string[] = [];

type StateListEntry = Readonly<{
  counties: number;
  detail: string;
  population: number;
  state: string;
}>;

type CountyListEntry = Readonly<{
  county: string;
  population: number;
}>;

async function createDataRoot(): Promise<string> {
  const root = await mkdtemp(join(tmpdir(), "states-import-"));
  await mkdir(join(root, "usa-states"));
  await mkdir(join(root, "states"));
  temporaryRoots.push(root);
  return root;
}

async function writeJson(
  root: string,
  relativePath: string,
  value: unknown,
): Promise<void> {
  await writeFile(join(root, relativePath), JSON.stringify(value));
}

function recordAt(
  records: readonly ImportRecord[],
  index: number,
): ImportRecord {
  const record = records[index];
  if (record === undefined) {
    throw new Error(`Missing import record at index ${index}`);
  }
  return record;
}

describe("readImportData", () => {
  afterEach(async () => {
    await Promise.all(
      temporaryRoots
        .splice(0)
        .map((root: string) => rm(root, { force: true, recursive: true })),
    );
  });

  it("returns immutable records resolved from detail URLs without a network request", async () => {
    const root = await createDataRoot();
    const stateList: readonly StateListEntry[] = [
      {
        counties: 1,
        detail: "http://localhost:nnn/state/Alabama",
        population: 10,
        state: "Alabama",
      },
      {
        counties: 1,
        detail: "http://localhost:nnn/state/District+of+Columbia",
        population: 20,
        state: "District of Columbia",
      },
      {
        counties: 2,
        detail: "http://localhost:9/state/New%20York",
        population: 30,
        state: "New York",
      },
    ];
    await writeJson(root, "usa-states/USA-states.json", stateList);
    await writeJson(root, "states/Alabama.json", [
      { county: "Autauga County", population: 4 },
    ] satisfies readonly CountyListEntry[]);
    await writeJson(root, "states/District of Columbia.json", [
      { county: "District of Columbia", population: 20 },
    ] satisfies readonly CountyListEntry[]);
    await writeJson(root, "states/New York.json", [
      { county: "Albany County", population: 11 },
      { county: "Bronx County", population: 19 },
    ] satisfies readonly CountyListEntry[]);
    const records = await readImportData(root);
    const alabama = recordAt(records, 0);
    const district = recordAt(records, 1);
    const newYork = recordAt(records, 2);
    expect(records).toHaveLength(3);
    expect(alabama).toEqual({
      counties: [{ name: "Autauga County", population: 4 }],
      declaredCountyCount: 1,
      name: "Alabama",
      population: 10,
    });
    expect(district).toEqual({
      counties: [{ name: "District of Columbia", population: 20 }],
      declaredCountyCount: 1,
      name: "District of Columbia",
      population: 20,
    });
    expect(newYork).toEqual({
      counties: [
        { name: "Albany County", population: 11 },
        { name: "Bronx County", population: 19 },
      ],
      declaredCountyCount: 2,
      name: "New York",
      population: 30,
    });
    expect(Object.isFrozen(records)).toBe(true);
    expect(Object.isFrozen(alabama)).toBe(true);
    expect(Object.isFrozen(alabama.counties)).toBe(true);
    expect(Object.isFrozen(alabama.counties[0])).toBe(true);
  });

  it("rejects malformed state-list JSON", async () => {
    const root = await createDataRoot();
    await writeFile(join(root, "usa-states/USA-states.json"), "{");
    await expect(readImportData(root)).rejects.toThrow(/Malformed JSON/);
  });

  it("rejects malformed county JSON", async () => {
    const root = await createDataRoot();
    await writeJson(root, "usa-states/USA-states.json", [
      {
        counties: 1,
        detail: "http://localhost:nnn/state/Alabama",
        population: 10,
        state: "Alabama",
      },
    ]);
    await writeFile(join(root, "states/Alabama.json"), "{");
    await expect(readImportData(root)).rejects.toThrow(/Malformed JSON/);
  });

  it("rejects an absent county detail file", async () => {
    const root = await createDataRoot();
    await writeJson(root, "usa-states/USA-states.json", [
      {
        counties: 1,
        detail: "http://localhost:nnn/state/Alabama",
        population: 10,
        state: "Alabama",
      },
    ]);
    await expect(readImportData(root)).rejects.toThrow(/Alabama\.json/);
  });

  it("rejects an extra county detail file", async () => {
    const root = await createDataRoot();
    await writeJson(root, "usa-states/USA-states.json", [
      {
        counties: 1,
        detail: "http://localhost:nnn/state/Alabama",
        population: 10,
        state: "Alabama",
      },
    ]);
    await writeJson(root, "states/Alabama.json", [
      { county: "Autauga County", population: 4 },
    ]);
    await writeJson(root, "states/Extra.json", [
      { county: "Extra County", population: 1 },
    ]);
    await expect(readImportData(root)).rejects.toThrow(/Extra\.json/);
  });

  it("rejects a detail URL that names a different state", async () => {
    const root = await createDataRoot();
    await writeJson(root, "usa-states/USA-states.json", [
      {
        counties: 1,
        detail: "http://localhost:nnn/state/Alaska",
        population: 10,
        state: "Alabama",
      },
    ]);
    await writeJson(root, "states/Alaska.json", [
      { county: "Aleutians East Borough", population: 4 },
    ]);
    await expect(readImportData(root)).rejects.toThrow(/does not match/i);
  });

  it("rejects a negative population in a county detail file", async () => {
    const root = await createDataRoot();
    await writeJson(root, "usa-states/USA-states.json", [
      {
        counties: 1,
        detail: "http://localhost:nnn/state/Alabama",
        population: 10,
        state: "Alabama",
      },
    ]);
    await writeJson(root, "states/Alabama.json", [
      { county: "Autauga County", population: -1 },
    ]);
    await expect(readImportData(root)).rejects.toThrow(/non-negative integer/i);
  });
});
