import { drizzle } from "drizzle-orm/postgres";
import { readDatabaseUrl } from "./database-url.ts";

export const database = drizzle(readDatabaseUrl(process.env));
