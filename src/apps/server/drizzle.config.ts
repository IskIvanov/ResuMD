import { defineConfig } from "drizzle-kit";
import { readDatabaseUrl } from "./src/db/database-url.ts";

export default defineConfig({
  out: "./drizzle",
  schema: "./src/db/schema.ts",
  dialect: "postgresql",
  dbCredentials: {
    url: readDatabaseUrl(process.env),
  },
});
