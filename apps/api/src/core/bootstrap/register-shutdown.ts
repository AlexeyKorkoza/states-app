import type { Server } from "node:http";

import type { Logger } from "pino";
import type { DataSource } from "typeorm";

/**
 * Closes the HTTP server and the database on SIGINT and SIGTERM.
 * @param server - Listening API server.
 * @param logger - Structured logger for close failures.
 * @param dataSource - Database connection owned by startup.
 */
export function registerShutdown(
  server: Server,
  logger: Logger,
  dataSource: DataSource,
): void {
  let isClosing = false;
  const closeServer = (): void => {
    if (isClosing) {
      return;
    }
    isClosing = true;
    server.close((error) => {
      const closeDatabase = dataSource.isInitialized
        ? dataSource.destroy()
        : Promise.resolve();
      void closeDatabase.then(
        () => {
          if (error) {
            logger.error({ err: error }, "api server close failed");
            process.exit(1);
          }
          process.exit(0);
        },
        (destroyError: unknown) => {
          logger.error({ err: destroyError }, "database close failed");
          process.exit(1);
        },
      );
    });
  };
  process.on("SIGINT", closeServer);
  process.on("SIGTERM", closeServer);
}
