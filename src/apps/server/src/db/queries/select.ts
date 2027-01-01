import { desc } from "drizzle-orm";
import { ResumdError } from "@resumd/core/utils/error.ts";
import { database } from "../client.ts";
import { resumeVersions } from "../schema.ts";

const LIST_FAILED =
  "Could not read the resume versions. Check that the database is running.";

/** What a list of Versions shows of each one; the resume stays in the database. */
export type ResumeVersionSummary = Pick<
  typeof resumeVersions.$inferSelect,
  "id" | "createdAt"
>;

export async function listResumeVersions(): Promise<ResumeVersionSummary[]> {
  try {
    return await database
      .select({ id: resumeVersions.id, createdAt: resumeVersions.createdAt })
      .from(resumeVersions)
      .orderBy(desc(resumeVersions.createdAt), desc(resumeVersions.id));
  } catch (caught) {
    throw new ResumdError(LIST_FAILED, { cause: caught });
  }
}
