import { ResumdError, describeCaught } from "@resumd/core/utils/error.ts";
import { database } from "../client.ts";
import { resumeVersions } from "../schema.ts";

const INSERT_FAILED = "Could not save the resume version";

export type NewResumeVersion = typeof resumeVersions.$inferInsert;

export async function insertResumeVersion(
  newResumeVersion: NewResumeVersion,
): Promise<string | undefined> {
  try {
    const [inserted] = await database
      .insert(resumeVersions)
      .values(newResumeVersion)
      .returning({ id: resumeVersions.id });
    return inserted?.id;
  } catch (caught) {
    // Drizzle's error quotes the query's parameters, which are the resume, and
    // the log prints it. Keep only the database's own message.
    let reason = describeCaught(caught);
    if (caught instanceof Error && caught.cause) {
      reason = describeCaught(caught.cause);
    }
    throw new ResumdError(`${INSERT_FAILED}: ${reason}`);
  }
}
