/**
 * types.ts
 *
 * Types the JSON Resume tools share, inferred from schema.ts.
 */

import type { z } from "zod";
import type { JsonResumeSchema } from "./schema.ts";

/** A resume.json, parsed: one JSON object, its fields unchecked. */
export type JsonResume = z.infer<typeof JsonResumeSchema>;
