import { existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

/**
 * Loads the API `.env` file when it exists.
 * The file is one directory above the caller module, which is `src/main.ts`.
 * @param moduleUrl - `import.meta.url` of the caller.
 */
export function loadLocalEnvironmentFile(moduleUrl: string): void {
  const moduleDirectory = dirname(fileURLToPath(moduleUrl));
  const environmentFilePath = resolve(moduleDirectory, "../.env");
  if (!existsSync(environmentFilePath)) {
    return;
  }
  process.loadEnvFile(environmentFilePath);
}
