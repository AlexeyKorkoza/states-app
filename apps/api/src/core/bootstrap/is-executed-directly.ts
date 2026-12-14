import { pathToFileURL } from "node:url";

/**
 * Reports whether the caller module is the process entry point.
 * `import.meta.url` must come from the caller. This file is never the entry point.
 * @param moduleUrl - `import.meta.url` of the caller.
 * @returns True when Node started that module directly.
 */
export function isExecutedDirectly(moduleUrl: string): boolean {
  const entryPath = process.argv[1];
  if (entryPath === undefined) {
    return false;
  }
  return moduleUrl === pathToFileURL(entryPath).href;
}
