import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import type { ImportRecord } from "../types/import-record.js";
import { readImportData } from "./read-import-data.js";
import { validateImportData } from "./validate-import-data.js";

const PACKAGED_STATE_COUNT = 51;

type ImportRecordInput = Readonly<{
  counties?: ImportRecord["counties"];
  declaredCountyCount?: number;
  name?: string;
  population?: number;
}>;

function createRecord(input: ImportRecordInput = {}): ImportRecord {
  return {
    counties: input.counties ?? [{ name: "Alpha County", population: 5 }],
    declaredCountyCount: input.declaredCountyCount ?? 1,
    name: input.name ?? "Alabama",
    population: input.population ?? 10,
  };
}

function packagedDataRoot(): string {
  return resolve(dirname(fileURLToPath(import.meta.url)), "../../../data");
}

describe("validateImportData", () => {
  it("accepts records whose county population sum differs from the state population", () => {
    const record = createRecord({
      counties: [{ name: "Alpha County", population: 4 }],
      population: 10,
    });
    expect(validateImportData([record])).toEqual([record]);
  });

  it("rejects a negative state population", () => {
    expect(() => {
      validateImportData([createRecord({ population: -1 })]);
    }).toThrow(/state population must be a non-negative integer/i);
  });

  it("rejects a fractional state population", () => {
    expect(() => {
      validateImportData([createRecord({ population: 1.5 })]);
    }).toThrow(/state population must be a non-negative integer/i);
  });

  it("rejects a negative county population", () => {
    expect(() => {
      validateImportData([
        createRecord({
          counties: [{ name: "Alpha County", population: -5 }],
        }),
      ]);
    }).toThrow(/county population must be a non-negative integer/i);
  });

  it("rejects surrounding whitespace in a state name", () => {
    expect(() => {
      validateImportData([createRecord({ name: " Alabama" })]);
    }).toThrow(
      /state name must be non-empty and must not have surrounding whitespace/i,
    );
  });

  it("rejects surrounding whitespace in a county name", () => {
    expect(() => {
      validateImportData([
        createRecord({
          counties: [{ name: "Alpha County ", population: 5 }],
        }),
      ]);
    }).toThrow(
      /county name must be non-empty and must not have surrounding whitespace/i,
    );
  });

  it("rejects case-insensitive duplicate state names", () => {
    expect(() => {
      validateImportData([
        createRecord({ name: "Maine" }),
        createRecord({ name: "maine" }),
      ]);
    }).toThrow(/duplicate state name: maine/i);
  });

  it("rejects case-insensitive duplicate county names within a state", () => {
    expect(() => {
      validateImportData([
        createRecord({
          counties: [
            { name: "York County", population: 1 },
            { name: "york county", population: 2 },
          ],
          declaredCountyCount: 2,
          name: "Maine",
        }),
      ]);
    }).toThrow(/duplicate county name in Maine: york county/i);
  });

  it("allows the same county name in different states", () => {
    const maine = createRecord({
      counties: [{ name: "York County", population: 1 }],
      name: "Maine",
    });
    const virginia = createRecord({
      counties: [{ name: "York County", population: 2 }],
      name: "Virginia",
      population: 8,
    });
    expect(validateImportData([maine, virginia])).toEqual([maine, virginia]);
  });

  it("rejects a declared county count that differs from the detail rows", () => {
    expect(() => {
      validateImportData([
        createRecord({
          declaredCountyCount: 2,
          name: "Alabama",
        }),
      ]);
    }).toThrow(/county count mismatch for Alabama: declared 2, actual 1/i);
  });

  it("accepts the packaged state dataset", async () => {
    const records = validateImportData(
      await readImportData(packagedDataRoot()),
    );
    const district = records.find((record: ImportRecord) => {
      return record.name === "District of Columbia";
    });
    expect(records).toHaveLength(PACKAGED_STATE_COUNT);
    expect(district).toEqual({
      counties: [{ name: "District of Columbia", population: 646449 }],
      declaredCountyCount: 1,
      name: "District of Columbia",
      population: 646449,
    });
  });
});
