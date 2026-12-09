/**
 * schema.ts
 *
 * What export-cv accepts as a resume.json. Every JSON Resume field is
 * optional and the themes skip what they can't read, so only its shape is
 * checked: one JSON object.
 */

import { z } from "zod";

export const JsonResumeSchema = z.record(z.string(), z.unknown());
