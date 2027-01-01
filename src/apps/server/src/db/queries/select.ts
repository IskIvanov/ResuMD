import { desc } from "drizzle-orm";
import { ResumdError } from "@resumd/core/utils/error.ts";
import { database } from "../client.ts";
import { resumeVersions } from "../schema.ts";

const LIST_FAILED =
  "Could not read the resume versions. Check that the database is running.";

export type ResumeVersion = typeof resumeVersions.$inferSelect;

export async function listResumeVersions(): Promise<ResumeVersion[]> {
  try {
    return await database
      .select()
      .from(resumeVersions)
      .orderBy(desc(resumeVersions.createdAt), desc(resumeVersions.id));
  } catch (caught) {
    throw new ResumdError(LIST_FAILED, { cause: caught });
  }
}
