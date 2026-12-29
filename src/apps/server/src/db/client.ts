import { drizzle } from "drizzle-orm/postgres";

export const database = drizzle(process.env.DATABASE_URL!);
