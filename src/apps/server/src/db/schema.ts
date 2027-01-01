import { integer, pgTable, text, timestamp, jsonb } from "drizzle-orm/pg-core";
import type { ResumeMd } from "@resumd/core/resume-md/types.js";

/** Every saved Version of the resume, as the full Resume.md text. */
export const resumeVersions = pgTable("resume_versions", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  markdown: text("markdown").notNull(),
  resume: jsonb("resume").$type<ResumeMd>().notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});
