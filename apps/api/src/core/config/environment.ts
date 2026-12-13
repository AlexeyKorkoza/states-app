import { environmentSchema } from "./environment.schema.js";

type Environment = Readonly<{
  allowedOrigins: readonly string[];
  apiPort: number;
  databaseUrl: string;
  logLevel: string;
  nodeEnvironment: "development" | "test" | "production";
  publicApiUrl: URL;
}>;

/**
 * Parses and validates runtime environment variables.
 * @param input - Process environment values to validate.
 * @returns The validated environment.
 */
export function parseEnvironment(input: NodeJS.ProcessEnv): Environment {
  return environmentSchema.parse(input);
}
