import { render as renderPro } from "jsonresume-theme-pro";
import { PLATFORM } from "../platform.ts";
import { defineTool } from "../../cli/define-tool.ts";
import {
  OptionKind,
  FileExtension,
  type OptionSpecs,
  type ToolSpec,
} from "../../cli/types.ts";
import { renderProPdf } from "@resumd/core/json-resume/typst/pdf.ts";
import { JsonResumeSchema } from "@resumd/core/json-resume/schema.ts";
import type { JsonResume } from "@resumd/core/json-resume/types.ts";

const EXPORT_CV_TITLE = "Export CV Theme";
const EXPORT_CV_TOOL_DESCRIPTION =
  "Render resume.json as a PDF or HTML CV in a theme";

/** The themes resumd renders itself; others go through JSON Resume's CLI. */
enum CvTheme {
  PRO = "pro",
}

/** The files export-cv writes. */
enum ExportFormat {
  PDF = "pdf",
  HTML = "html",
}

const exportCvOptions = {
  resume: {
    question: "Path to resume.json",
    kind: OptionKind.Path,
    path: { extensions: [FileExtension.Json], mustExist: true },
    required: false,
    default: () => "resume.json",
  },
  theme: {
    question: "Theme",
    kind: OptionKind.Choice,
    choices: Object.values(CvTheme),
    required: false,
    default: () => CvTheme.PRO,
  },
  format: {
    question: "Export format",
    kind: OptionKind.Choice,
    choices: Object.values(ExportFormat),
    required: false,
    default: () => ExportFormat.PDF,
  },
  output: {
    question: "Path to save the CV to",
    kind: OptionKind.Path,
    path: {
      extensions: [FileExtension.Pdf, FileExtension.Html],
      mustExist: false,
    },
    required: false,
    default: (answers) => `resume.${answers.format ?? ExportFormat.PDF}`,
  },
} satisfies OptionSpecs;

type RunExportCv = ToolSpec<typeof exportCvOptions>["run"];

const wroteCv = (output: string, theme: CvTheme): string =>
  `✓ Wrote ${output} (theme: ${theme})`;

const outputExists = (path: string): string =>
  `${path} already exists. Pass --output to write the CV somewhere else, ` +
  "or move that file first.";

const notJsonResume = (path: string): string =>
  `${path} isn't a JSON Resume object. Write it with generate-json-resume, ` +
  "or fix it to follow jsonresume.org/schema.";

/** Reads resume.json, checking that it holds one JSON object. */
function readJsonResume(path: string, text: string): JsonResume {
  try {
    return JsonResumeSchema.parse(JSON.parse(text));
  } catch (caught) {
    throw new Error(notJsonResume(path), { cause: caught });
  }
}

const runExportCv: RunExportCv = async (
  { resume, theme, format, output },
  dependencies,
) => {
  if (dependencies.exists(output)) throw new Error(outputExists(output));
  const resumeJson = dependencies.readFile(resume);
  const jsonResume = readJsonResume(resume, resumeJson);
  if (format === ExportFormat.PDF) {
    dependencies.writeFile(output, renderProPdf(resumeJson));
  } else {
    const html = renderPro(jsonResume);
    dependencies.writeFile(output, new TextEncoder().encode(html));
  }
  dependencies.log(wroteCv(output, theme));
};

/** Renders a resume.json as a CV in a theme, as a PDF or an HTML page. */
export const exportCvTool = defineTool({
  id: "export-cv",
  platform: PLATFORM,
  title: EXPORT_CV_TITLE,
  description: EXPORT_CV_TOOL_DESCRIPTION,
  options: exportCvOptions,
  run: runExportCv,
});
