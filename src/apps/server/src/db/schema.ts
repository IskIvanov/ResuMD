import { jsonb, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import type { ResumeMd } from "@resumd/core/resume-md/types.js";

/** Every saved Version of the resume, as the full Resume.md text. */
export const resumeVersions = pgTable("resume_versions", {
  id: uuid("id").primaryKey().defaultRandom(),
  markdown: text("markdown").notNull(),
  resume: jsonb("resume").$type<ResumeMd>().notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});
