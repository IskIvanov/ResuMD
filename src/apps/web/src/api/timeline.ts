import { z } from "zod";
import { fetchAPI } from "./fetch-api.ts";

const TIMELINE_ENDPOINT = "/timeline";

const ResumeVersionSchema = z.object({
  id: z.number(),
  createdAt: z.iso.datetime(),
});
const TimelineSchema = z.object({ versions: z.array(ResumeVersionSchema) });

export type ResumeVersion = z.infer<typeof ResumeVersionSchema>;

/** Every saved Version, newest first. */
export async function fetchTimeline(): Promise<ResumeVersion[]> {
  const { versions } = await fetchAPI(TIMELINE_ENDPOINT, {
    responseSchema: TimelineSchema,
  });
  return versions;
}
