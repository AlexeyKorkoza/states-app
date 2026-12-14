import { readdir, readFile } from "node:fs/promises";
import { relative, resolve } from "node:path";

import { z } from "zod";

import { countySourceSchema } from "../schemas/county-source.schema.js";
import { stateSourceSchema } from "../schemas/state-source.schema.js";
import type { ImportRecord } from "../types/import-record.js";

const COUNTY_DIRECTORY_NAME = "states";
const COUNTY_FILE_EXTENSION = ".json";
const STATE_LIST_RELATIVE_PATH = "usa-states/USA-states.json";
// Placeholder port "nnn" is not a valid WHATWG URL, so the path is parsed directly.
const STATE_DETAIL_URL_PATTERN = /^https?:\/\/[^/\s]+\/state\/([^/?#]+)\/?$/;

type CountySource = z.infer<typeof countySourceSchema>;
type StateSource = z.infer<typeof stateSourceSchema>;

function parseJsonText(contents: string, label: string): unknown {
  try {
    return JSON.parse(contents) as unknown;
  } catch (error: unknown) {
    const reason =
      error instanceof Error ? error.message : "Unknown JSON error";
    throw new Error(`Malformed JSON in ${label}: ${reason}`, { cause: error });
  }
}

async function readJsonFile(filePath: string, label: string): Promise<unknown> {
  let contents: string;
  try {
    contents = await readFile(filePath, "utf8");
  } catch (error: unknown) {
    const reason =
      error instanceof Error ? error.message : "Unknown read error";
    throw new Error(`Unable to read ${label}: ${reason}`, { cause: error });
  }
  return parseJsonText(contents, label);
}

function issueMessage(issues: readonly { message: string }[]): string {
  const issue = issues[0];
  if (issue === undefined) {
    return "validation failed";
  }
  return issue.message;
}

function parseStateList(value: unknown): readonly StateSource[] {
  const parsed = z.array(stateSourceSchema).safeParse(value);
  if (!parsed.success) {
    throw new Error(`Invalid state list: ${issueMessage(parsed.error.issues)}`);
  }
  return parsed.data;
}

function parseCountyList(
  value: unknown,
  label: string,
): readonly CountySource[] {
  const parsed = z.array(countySourceSchema).safeParse(value);
  if (!parsed.success) {
    throw new Error(`Invalid ${label}: ${issueMessage(parsed.error.issues)}`);
  }
  return parsed.data;
}

function resolveCountyFileName(detail: string, stateName: string): string {
  const match = STATE_DETAIL_URL_PATTERN.exec(detail);
  const encodedName = match?.[1];
  if (encodedName === undefined) {
    throw new Error(`Detail URL for ${stateName} is not a state detail URL`);
  }
  let decodedName: string;
  try {
    decodedName = decodeURIComponent(encodedName.replaceAll("+", " "));
  } catch (error: unknown) {
    const reason =
      error instanceof Error ? error.message : "Unknown encoding error";
    throw new Error(
      `Detail URL for ${stateName} has invalid percent-encoding: ${reason}`,
      { cause: error },
    );
  }
  if (decodedName !== stateName) {
    throw new Error(
      `Detail URL for ${stateName} does not match the state name`,
    );
  }
  return `${decodedName}${COUNTY_FILE_EXTENSION}`;
}

function assertUniqueFileNames(fileNames: readonly string[]): void {
  const seenNames = new Set<string>();
  for (const fileName of fileNames) {
    if (seenNames.has(fileName)) {
      throw new Error(`Duplicate county detail file: ${fileName}`);
    }
    seenNames.add(fileName);
  }
}

function assertDetailFiles(
  expectedNames: readonly string[],
  actualNames: readonly string[],
): void {
  const expected = new Set(expectedNames);
  const actual = new Set(actualNames);
  const missing = expectedNames.filter((name: string) => !actual.has(name));
  const unexpected = actualNames.filter((name: string) => !expected.has(name));
  if (missing.length === 0 && unexpected.length === 0) {
    return;
  }
  const missingText = missing.length === 0 ? "none" : missing.join(", ");
  const unexpectedText =
    unexpected.length === 0 ? "none" : unexpected.join(", ");
  throw new Error(
    `County detail files do not match the state list. Missing: ${missingText}. Unexpected: ${unexpectedText}.`,
  );
}

function resolveCountyFilePath(
  statesDirectory: string,
  fileName: string,
): string {
  const filePath = resolve(statesDirectory, fileName);
  const pathWithinDirectory = relative(statesDirectory, filePath);
  if (pathWithinDirectory !== fileName || pathWithinDirectory.includes("..")) {
    throw new Error(`County detail file name is not safe: ${fileName}`);
  }
  return filePath;
}

function freezeRecord(
  state: StateSource,
  counties: readonly CountySource[],
): ImportRecord {
  const countyRecords = Object.freeze(
    counties.map((county: CountySource) => {
      return Object.freeze({
        name: county.county,
        population: county.population,
      });
    }),
  );
  return Object.freeze({
    counties: countyRecords,
    declaredCountyCount: state.counties,
    name: state.state,
    population: state.population,
  });
}

async function listCountyEntryNames(
  statesDirectory: string,
): Promise<readonly string[]> {
  const entries = await readdir(statesDirectory, { withFileTypes: true });
  return entries.map((entry) => entry.name);
}

async function readCountyRecord(
  statesDirectory: string,
  fileName: string,
  state: StateSource,
): Promise<ImportRecord> {
  const label = `${COUNTY_DIRECTORY_NAME}/${fileName}`;
  const counties = parseCountyList(
    await readJsonFile(resolveCountyFilePath(statesDirectory, fileName), label),
    label,
  );
  return freezeRecord(state, counties);
}

async function readRecords(
  statesDirectory: string,
  stateList: readonly StateSource[],
  fileNames: readonly string[],
): Promise<readonly ImportRecord[]> {
  const records: ImportRecord[] = [];
  for (let index = 0; index < stateList.length; index += 1) {
    const state = stateList[index];
    const fileName = fileNames[index];
    if (state === undefined || fileName === undefined) {
      throw new Error("State list and county file names are misaligned");
    }
    records.push(await readCountyRecord(statesDirectory, fileName, state));
  }
  return Object.freeze(records);
}

/**
 * Reads the packaged state list and county files into immutable import records.
 * Detail URLs are mapped to local file names and are never requested over the network.
 * @param rootPath - Directory that contains `usa-states` and `states`.
 * @returns One record per state, in source order.
 */
export async function readImportData(
  rootPath: string,
): Promise<readonly ImportRecord[]> {
  const stateList = parseStateList(
    await readJsonFile(
      resolve(rootPath, STATE_LIST_RELATIVE_PATH),
      STATE_LIST_RELATIVE_PATH,
    ),
  );
  const fileNames = stateList.map((state: StateSource) => {
    return resolveCountyFileName(state.detail, state.state);
  });
  assertUniqueFileNames(fileNames);
  const statesDirectory = resolve(rootPath, COUNTY_DIRECTORY_NAME);
  assertDetailFiles(fileNames, await listCountyEntryNames(statesDirectory));
  return readRecords(statesDirectory, stateList, fileNames);
}
