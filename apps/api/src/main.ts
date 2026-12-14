import { createApp } from "./app.ts";
import { isExecutedDirectly } from "./core/bootstrap/is-executed-directly.ts";
import { loadLocalEnvironmentFile } from "./core/bootstrap/load-local-environment-file.ts";
import { registerShutdown } from "./core/bootstrap/register-shutdown.ts";
import { parseEnvironment } from "./core/config/environment.ts";
import { createLogger } from "./core/logging/logger.ts";

/**
 * Parses the environment, listens on the configured port, and closes on SIGINT and SIGTERM.
 * A database that is down does not stop liveness. Readiness reports that failure.
 */
export async function startServer(): Promise<void> {
  loadLocalEnvironmentFile(import.meta.url);
  const environment = parseEnvironment(process.env);
  const logger = createLogger(environment.logLevel);
  const { dataSource } = await import("./database/data-source.ts");
  try {
    await dataSource.initialize();
    logger.info("database connection established");
  } catch (error: unknown) {
    logger.error({ err: error }, "database connection failed");
  }

  const app = createApp({ dataSource, environment, logger });
  const server = app.listen(environment.apiPort, () => {
    logger.info({ apiPort: environment.apiPort }, "api server listening");
  });

  server.on("error", (error: unknown) => {
    logger.error({ err: error }, "api server failed");
    process.exit(1);
  });

  registerShutdown(server, logger, dataSource);
}

if (isExecutedDirectly(import.meta.url)) {
  startServer().catch(() => {
    process.stderr.write("api server failed to start\n");
    process.exit(1);
  });
}
