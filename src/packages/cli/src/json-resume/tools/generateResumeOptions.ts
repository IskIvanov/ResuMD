import { PLATFORM } from "../platform.ts";
import { defineTool } from "../../cli/define-tool.ts";
import {
  OptionKind,
  FileExtension,
  type OptionSpecs,
  type ToolSpec,
} from "../../cli/types.ts";
import { parseResumeMd } from "@resumd/core/resume-md/parser.ts";
import { toJsonResume } from "@resumd/core/json-resume/mapping.ts";

const JSON_RESUME_TITLE = "Generate JSON Resume";
const JSON_RESUME_TOOL_DESCRIPTION = "Write Resume.md as a JSON Resume";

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
export const generateResumeJsonTool = defineTool({
  id: "generate-resume-json",
  platform: PLATFORM,
  title: JSON_RESUME_TITLE,
  description: JSON_RESUME_TOOL_DESCRIPTION,
  options: generateJsonResumeOptions,
  run: runGenerateJsonResume,
});
