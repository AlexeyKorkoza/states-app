import { existsSync } from "node:fs";
import type { Server } from "node:http";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import type { Logger } from "pino";

import { createApp } from "./app.ts";
import { parseEnvironment } from "./core/config/environment.ts";
import { createLogger } from "./core/logging/logger.ts";

function isExecutedDirectly(): boolean {
  const entryPath = process.argv[1];
  if (entryPath === undefined) {
    return false;
  }
  return import.meta.url === pathToFileURL(entryPath).href;
}

function loadLocalEnvironmentFile(): void {
  const moduleDirectory = dirname(fileURLToPath(import.meta.url));
  const environmentFilePath = resolve(moduleDirectory, "../.env");
  if (!existsSync(environmentFilePath)) {
    return;
  }
  process.loadEnvFile(environmentFilePath);
}

function registerShutdown(server: Server, logger: Logger): void {
  let isClosing = false;
  const closeServer = (): void => {
    if (isClosing) {
      return;
    }
    isClosing = true;
    server.close((error) => {
      if (error) {
        logger.error({ err: error }, "api server close failed");
        process.exit(1);
      }
      process.exit(0);
    });
  };
  process.on("SIGINT", closeServer);
  process.on("SIGTERM", closeServer);
}

/**
 * Parses the environment, listens on the configured port, and closes on SIGINT and SIGTERM.
 */
export function startServer(): void {
  loadLocalEnvironmentFile();
  const environment = parseEnvironment(process.env);
  const logger = createLogger(environment.logLevel);
  const app = createApp({ environment, logger });
  const server = app.listen(environment.apiPort, () => {
    logger.info({ apiPort: environment.apiPort }, "api server listening");
  });
  server.on("error", (error: unknown) => {
    logger.error({ err: error }, "api server failed");
    process.exit(1);
  });
  registerShutdown(server, logger);
}

if (isExecutedDirectly()) {
  startServer();
}
