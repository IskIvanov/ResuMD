/**
 * index.ts
 *
 * The JSON Resume platform: a tool that writes Resume.md as a resume.json
 * (jsonresume.org/schema). It needs no account, so there is no Connect.
 */

import {
    type ToolDefinition
} from "../cli/types.ts";
import { generateResumeJsonTool } from "./tools/generateResumeOptions.ts";
import { exportCvTool } from "./tools/exportCvOptions.ts";

export const PLATFORM = "JSON Resume";

/** The JSON Resume tools, in menu order. */
export const JSON_RESUME_TOOLS: ToolDefinition[] = [
  generateResumeJsonTool,
  exportCvTool,
];
