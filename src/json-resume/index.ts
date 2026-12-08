/**
 * index.ts
 *
 * The JSON Resume platform: a tool that writes Resume.md as a resume.json
 * (jsonresume.org/schema). It needs no account, so there is no Connect.
 */

import { defineTool } from "../cli/define-tool.ts";
import {
  FileExtension,
  OptionKind,
  type OptionSpecs,
  type ToolDefinition,
  type ToolSpec,
} from "../cli/types.ts";
import { parseResumeMd } from "../resume-md/parser.ts";
import { toJsonResume } from "./mapping.ts";

const PLATFORM = "JSON Resume";

/** The formats generate-json-resume writes. */
const CvFormat = {
  Json: "json",
} as const;

const generateJsonResumeOptions = {
  resume: {
    question: "Path to Resume.md",
    kind: OptionKind.Path,
    path: { extensions: [FileExtension.Markdown], mustExist: true },
    required: false,
    default: () => "Resume.md",
  },
  format: {
    question: "Format",
    kind: OptionKind.Choice,
    choices: Object.values(CvFormat),
    required: false,
    default: () => CvFormat.Json,
  },
  output: {
    question: "Path to save the CV to",
    kind: OptionKind.Path,
    path: { extensions: [FileExtension.Json], mustExist: false },
    required: false,
    default: (answers) => `resume.${answers.format ?? CvFormat.Json}`,
  },
} satisfies OptionSpecs;

type RunGenerateJsonResume = ToolSpec<typeof generateJsonResumeOptions>["run"];

const runGenerateJsonResume: RunGenerateJsonResume = async (
  { resume, output },
  dependencies,
) => {
  if (dependencies.exists(output)) {
    throw new Error(
      `${output} already exists. Pass --output to write the CV somewhere ` +
        "else, or move that file first.",
    );
  }
  const resumeMd = parseResumeMd(dependencies.readFile(resume));
  const jsonResume = `${JSON.stringify(toJsonResume(resumeMd), null, 2)}\n`;
  dependencies.writeFile(output, new TextEncoder().encode(jsonResume));
  dependencies.log(`✓ Wrote ${output}`);
};

/** Writes Resume.md as a resume.json that follows the JSON Resume schema. */
export const generateJsonResumeTool = defineTool({
  id: "generate-json-resume",
  platform: PLATFORM,
  title: "Generate CV",
  description: "write Resume.md as a JSON Resume",
  options: generateJsonResumeOptions,
  run: runGenerateJsonResume,
});

/** The JSON Resume tools, in menu order. */
export const JSON_RESUME_TOOLS: readonly ToolDefinition[] = [
  generateJsonResumeTool,
//   
];
