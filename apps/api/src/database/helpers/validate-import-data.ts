import type { ImportRecord } from "../types/import-record.ts";

function assertNonNegativeInteger(value: number, label: string): void {
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new Error(`${label} must be a non-negative integer`);
  }
}

function assertCanonicalName(name: string, label: string): void {
  if (name.length === 0 || name !== name.trim()) {
    throw new Error(
      `${label} must be non-empty and must not have surrounding whitespace`,
    );
  }
}

function assertUniqueNames(
  names: readonly string[],
  createMessage: (name: string) => string,
): void {
  const seenNames = new Set<string>();
  for (const name of names) {
    const normalizedName = name.toLocaleLowerCase();
    if (seenNames.has(normalizedName)) {
      throw new Error(createMessage(name));
    }
    seenNames.add(normalizedName);
  }
}

function freezeImportRecord(record: ImportRecord): ImportRecord {
  const counties = Object.freeze(
    record.counties.map((county) => {
      return Object.freeze({
        name: county.name,
        population: county.population,
      });
    }),
  );
  return Object.freeze({
    counties,
    declaredCountyCount: record.declaredCountyCount,
    name: record.name,
    population: record.population,
  });
}

function assertRecord(record: ImportRecord): void {
  assertCanonicalName(record.name, "State name");
  assertNonNegativeInteger(record.population, "State population");
  assertNonNegativeInteger(record.declaredCountyCount, "Declared county count");
  for (const county of record.counties) {
    assertCanonicalName(county.name, "County name");
    assertNonNegativeInteger(county.population, "County population");
  }
  assertUniqueNames(
    record.counties.map((county) => county.name),
    (name: string) => `Duplicate county name in ${record.name}: ${name}`,
  );
  if (record.declaredCountyCount !== record.counties.length) {
    throw new Error(
      `County count mismatch for ${record.name}: declared ${record.declaredCountyCount}, actual ${record.counties.length}`,
    );
  }
}

/**
 * Rejects duplicate names, whitespace, invalid populations, and county-count mismatches.
 * A county population sum that differs from the state population is kept as supplied.
 * @param records - Records produced by the JSON reader.
 * @returns Frozen copies of the accepted records.
 */
export function validateImportData(
  records: readonly ImportRecord[],
): readonly ImportRecord[] {
  for (const record of records) {
    assertRecord(record);
  }
  assertUniqueNames(
    records.map((record: ImportRecord) => record.name),
    (name: string) => `Duplicate state name: ${name}`,
  );
  return Object.freeze(
    records.map((record: ImportRecord) => freezeImportRecord(record)),
  );
}
