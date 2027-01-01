import { ResumdError } from "@resumd/core/utils/error.ts";
import type { EnvironmentVariables } from "@resumd/core/utils/types.ts";

const DATABASE_URL_MISSING =
  "DATABASE_URL is not set. Copy .env.example to .env.";

export function readDatabaseUrl(
  environmentVariables: EnvironmentVariables,
): string {
  const databaseUrl = environmentVariables.DATABASE_URL;
  if (!databaseUrl) throw new ResumdError(DATABASE_URL_MISSING);
  return databaseUrl;
}
