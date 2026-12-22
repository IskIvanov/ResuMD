import { relative } from "node:path";
import { describe, expect, it } from "vitest";
import type { ToolDefinition, ToolDependencies } from "../cli/types.ts";
import { EXAMPLE_RESUME_MD } from "@resumd/core/resume-md/example.ts";
import { exportCvTool } from "./tools/exportCvOptions.ts";
import { generateResumeJsonTool } from "./tools/generateResumeOptions.ts";

// ─── Running a tool ───────────────────────────────────────────────────────────

const WORKING_DIRECTORY = "/work";

/** Fails the test that reaches it: these tools never call the outside world. */
function unreachable(): never {
  throw new Error("A JSON Resume tool reached the outside world");
}

/** What a tool printed, and the files it saved as text, by path relative to WORKING_DIRECTORY. */
interface ToolOutput {
  output: string[];
  savedFiles: Record<string, string>;
}

/**
 * Runs a tool from WORKING_DIRECTORY with its tool arguments, as
 * `bun run cli <id> …` would, against an in-memory file system.
 *
 * @param tool - A registered tool.
 * @param toolArguments - Its flags.
 * @param files - The files already there, by path relative to
 *   WORKING_DIRECTORY.
 * @returns The lines it printed and the files it saved.
 * @throws Whatever the tool throws.
 */
async function runTool(
  tool: ToolDefinition,
  toolArguments: readonly string[],
  files: Record<string, string>,
): Promise<ToolOutput> {
  const printed: ToolOutput = { output: [], savedFiles: {} };
  const dependencies: ToolDependencies = {
    workingDirectory: WORKING_DIRECTORY,
    environmentVariables: {},
    fetch: unreachable,
    newId: unreachable,
    today: unreachable,
    now: unreachable,
    readFile: (path) => {
      const text = files[relative(WORKING_DIRECTORY, path)];
      if (text === undefined) throw new Error(`No file at ${path}`);
      return text;
    },
    exists: (path) => relative(WORKING_DIRECTORY, path) in files,
    writeFile: (path, bytes) => {
      printed.savedFiles[relative(WORKING_DIRECTORY, path)] =
        new TextDecoder().decode(bytes);
    },
    settingsFile: "/home/jane/.config/resume-tools/.env",
    writePrivateFile: unreachable,
    log: (line) => printed.output.push(line),
    logError: unreachable,
  };
  await tool.run(toolArguments, dependencies);
  return printed;
}

/**
 * Runs generate-json-resume on a Resume.md and reads the resume.json it saved.
 *
 * @param resumeMd - The Resume.md text.
 * @returns The saved resume.json, parsed.
 */
async function generateFrom(resumeMd: string): Promise<JsonResumeFile> {
  const { savedFiles } = await runTool(
    generateResumeJsonTool,
    ["--format", "json"],
    { "Resume.md": resumeMd },
  );
  return JSON.parse(savedFiles["resume.json"] ?? "{}");
}

/** The parts of a saved resume.json these tests read. */
// biome-ignore lint/suspicious/noExplicitAny: the file is checked field by field.
type JsonResumeFile = Record<string, any>;

// ─── generate-json-resume ────────────────────────────────────────────────────

describe("generate-resume-json", () => {
  it("writes Jane Doe's basics to resume.json", async () => {
    const jsonResume = await generateFrom(EXAMPLE_RESUME_MD);

    expect(jsonResume.basics).toEqual({
      name: "Jane Doe",
      label: "Software Engineer",
      email: "jane.doe@example.com",
      phone: "+31 6 12345678",
      url: "https://example.com",
      summary:
        "Software engineer who builds reliable products end to end, from " +
        "API design to the interface people use every day.",
      location: { city: "Amsterdam", countryCode: "NL" },
      profiles: [
        { network: "LinkedIn", url: "https://linkedin.com/in/jane-doe" },
        { network: "GitHub", url: "https://github.com/jane-doe" },
      ],
    });
  });

  it("writes Jane Doe's jobs as work, with ISO dates and no reference emails", async () => {
    const jsonResume = await generateFrom(EXAMPLE_RESUME_MD);

    expect(jsonResume.work).toEqual([
      {
        name: "Acme BV",
        position: "Senior Software Engineer",
        location: "Amsterdam",
        startDate: "2021-01",
        summary: "Acme BV makes scheduling software for clinics across Europe.",
        highlights: [
          "Led the move of a legacy dashboard to a typed component " +
            "library, cutting release time in half.",
          "Designed the public REST API that partner integrations use.",
        ],
        keywords: ["TypeScript", "React", "Node.js", "PostgreSQL"],
        url: "https://acme.example",
      },
      {
        name: "Example Corp",
        position: "Software Engineer",
        location: "Utrecht",
        startDate: "2016-09",
        endDate: "2020-12",
        highlights: [
          "Built the billing service that handles every customer invoice.",
          "Cut the test suite's run time from 20 minutes to 4.",
        ],
        keywords: ["Python", "Django", "Vue.js"],
      },
    ]);
  });

  it("writes Jane Doe's schools as education, with year-only dates", async () => {
    const jsonResume = await generateFrom(EXAMPLE_RESUME_MD);

    expect(jsonResume.education).toEqual([
      {
        institution: "Example University",
        studyType: "Bachelor's degree",
        area: "Computer Science",
        score: "8.5 / 10",
        startDate: "2012",
        endDate: "2016",
        summary: "Focused on distributed systems and databases.",
        courses: ["Wrote a thesis on scheduling algorithms."],
        url: "https://university.example",
      },
    ]);
  });

  it("writes Jane Doe's other sections under their JSON Resume names", async () => {
    const jsonResume = await generateFrom(EXAMPLE_RESUME_MD);

    expect(jsonResume).toMatchObject({
      skills: [
        {
          name: "Languages",
          level: "Advanced",
          keywords: ["TypeScript", "Python", "SQL"],
        },
        { name: "Frontend", keywords: ["React", "Vue.js"] },
        { name: "Backend", keywords: ["Node.js", "Django", "PostgreSQL"] },
      ],
      projects: [
        {
          name: "Example Project",
          startDate: "2024",
          description:
            "A small tool that turns a Markdown file into a printable resume.",
          keywords: ["TypeScript", "Bun"],
          url: "https://github.com/jane-doe/example-project",
        },
      ],
      certificates: [
        {
          name: "Example Certification",
          issuer: "Example Issuer",
          date: "2023-06",
          url: "https://example.com/cert/EX-0001",
        },
      ],
      languages: [
        { language: "English", fluency: "Native" },
        { language: "Dutch", fluency: "Conversational" },
      ],
      interests: [
        { name: "Cycling", keywords: ["Road", "Gravel"] },
        { name: "Travel" },
        { name: "Photography" },
      ],
      references: [{ reference: "References available upon request" }],
      meta: { theme: "pro" },
    });
  });

  it("refuses to overwrite a file already at the output path", async () => {
    const files = {
      "Resume.md": EXAMPLE_RESUME_MD,
      "resume.json": '{ "basics": { "name": "Kept" } }',
    };

    await expect(
      runTool(generateResumeJsonTool, ["--format", "json"], files),
    ).rejects.toThrow("resume.json already exists");
  });

  it("writes to the path given with --output", async () => {
    const { savedFiles, output } = await runTool(
      generateResumeJsonTool,
      ["--format", "json", "--output", "cv/jane.json"],
      { "Resume.md": EXAMPLE_RESUME_MD },
    );

    expect(Object.keys(savedFiles)).toEqual(["cv/jane.json"]);
    expect(output).toEqual(["✓ Wrote /work/cv/jane.json"]);
  });

  it("reads periods with month names", async () => {
    const resumeMd = EXAMPLE_RESUME_MD.replace(
      "01/2021 – Present",
      "Jan 2021 – Dec 2023",
    );

    const jsonResume = await generateFrom(resumeMd);

    expect(jsonResume.work[0]).toMatchObject({
      startDate: "2021-01",
      endDate: "2023-12",
    });
  });

  it("refuses a period it can't read, naming the entry and the format to use", async () => {
    const resumeMd = EXAMPLE_RESUME_MD.replace(
      "09/2016 – 12/2020",
      "Spring 2020",
    );

    await expect(generateFrom(resumeMd)).rejects.toThrow(
      `jobs[1].period: "Spring 2020" isn't a date range; write it like ` +
        "01/2020 – 06/2021",
    );
  });
});

// ─── export-cv ───────────────────────────────────────────────────────────────

describe("export-cv", () => {
  it("writes Jane Doe's resume.json as an HTML CV in the pro theme", async () => {
    const { savedFiles } = await runTool(
      generateResumeJsonTool,
      ["--format", "json"],
      { "Resume.md": EXAMPLE_RESUME_MD },
    );

    const { savedFiles: exported, output } = await runTool(
      exportCvTool,
      ["--format", "html"],
      savedFiles,
    );

    const html = exported["resume.html"] ?? "";
    expect(html).toMatch(/^<!doctype html>/i);
    expect(html).toContain("Jane Doe");
    expect(html).toContain("Source Serif 4");
    expect(output).toEqual(["✓ Wrote /work/resume.html (theme: pro)"]);
  });

  it("writes a PDF by default, titled with Jane Doe's name", async () => {
    const { savedFiles } = await runTool(
      generateResumeJsonTool,
      ["--format", "json"],
      { "Resume.md": EXAMPLE_RESUME_MD },
    );

    const { savedFiles: exported, output } = await runTool(
      exportCvTool,
      [],
      savedFiles,
    );

    const pdf = exported["resume.pdf"] ?? "";
    expect(pdf.startsWith("%PDF-")).toBe(true);
    expect(pdf).toContain("/Title (Jane Doe)");
    expect(output).toEqual(["✓ Wrote /work/resume.pdf (theme: pro)"]);
  });

  it("refuses to overwrite a file already at the output path", async () => {
    const files = {
      "resume.json": '{ "basics": { "name": "Jane Doe" } }',
      "resume.pdf": "%PDF- kept",
    };

    await expect(runTool(exportCvTool, [], files)).rejects.toThrow(
      "/work/resume.pdf already exists",
    );
  });

  it.each([
    ["isn't JSON", "{ basics:"],
    ["isn't a JSON object", '["Jane Doe"]'],
  ])("refuses a resume.json that %s", async (_problem, resumeJson) => {
    await expect(
      runTool(exportCvTool, [], { "resume.json": resumeJson }),
    ).rejects.toThrow(
      "/work/resume.json isn't a JSON Resume object. Write it with " +
        "generate-json-resume, or fix it to follow jsonresume.org/schema.",
    );
  });
});
