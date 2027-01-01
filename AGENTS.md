# AGENTS.md

Guidance for working in `resumd`. See [README.md](README.md) for user docs
and [docs/interactive-cli.md](docs/interactive-cli.md) for the CLI design.

## What this is

A Bun + TypeScript (ESM, strict) CLI that keeps one `Resume.md`, hand-edited or
downloaded as Reactive Resume's Markdown export, and syncs it into Reactive
Resume via its API. A
cover-letter `.md` drives a Reactive Resume cover letter the same way.

This repo (`IskIvanov/resumd`) is a Bun workspace. Its CLI package,
`src/packages/cli`, is published to npm as `resumd-cli`: its `resumd` bin
runs `dist/cli.js`, a Node (>=20) bundle of `src/cli/index.ts` with core
inlined, and only `dist/` ships, plus the root `README.md` and `LICENSE`,
which `prepack` copies in. Publish from that folder (`npm publish`). The repo
holds code and templates only, never a real `Resume.md`.

## Commands

```bash
bun install                  # every workspace, one bun.lock
bun run check                # everything CI runs: test, typecheck, build, biome, knip (turbo)
bun run build                # resumd-cli's dist/ (turbo run build)
bun run cli                  # interactive menu
bun run cli <tool> [flags]   # run one tool directly
bun run test                 # vitest (watch mode; use `bunx vitest run` for one pass)
bunx vitest run src/packages/core/src/utils/string.test.ts -t slugify   # one file / one test
bun run typecheck            # tsc --noEmit in each package (turbo run typecheck)
bun run format               # biome check --write . (format + lint)
bun run knip                 # unused files, exports and dependencies (CI runs it)
bun run demo                 # re-record docs/assets/demo.gif from docs/demo.tape (VHS, via `brew bundle`)
```

Style (biome): 2 spaces, 80 cols, double quotes, semicolons, trailing commas.
Imports use explicit `.ts` extensions.

## Architecture

A Bun workspace: the root `package.json` is private, lists the workspaces
(`src/packages/*`, and `src/apps/*` for the web app and server to come) and
holds the shared dev tools. Installs are isolated: a package can import
only what its own `package.json` lists.

Turborepo (`turbo.json`) runs the tasks. Each package has its own `test`
(`vitest run`), `typecheck` (`tsc --noEmit`, with a `tsconfig.json` that
extends the root `tsconfig.base.json`) and, if it ships one, `build`; turbo
caches them in `.turbo/` and reruns only what changed. Biome and knip check
the whole repo, so they stay root tasks (`//#format:check`, `//#knip`) and
are never cached. Core has no build, so every task depends on `transit`,
which puts the files of the packages a package depends on into its cache
key: a change in core reruns the CLI's tests, typecheck and build. A new
package adds the `test` and `typecheck` scripts and the `tsconfig.json`;
`turbo.json` needs no change.

- `src/packages/core/` (`@resumd/core`, private, never published): the pure
  code: `utils/`, the `Resume.md` parser, each platform's `api/`,
  `operations/`, `mapping.ts`, `schema.ts` and `types.ts`, and the Typst PDF
  code (`json-resume/typst/`, server only; the browser must never import
  it). Its `exports` map serves the `.ts` source, so it has no build step:
  `import { slugify } from "@resumd/core/utils/string.ts"`. It never imports
  from another workspace.
- `src/packages/cli/` (`resumd-cli`): the CLI engine (`src/cli/`) and every
  tool: each platform's `index.ts`, `tools/` and tool tests. It lists
  `@resumd/core` as a `workspace:*` devDependency, because the build inlines
  it into `dist/cli.js`; the published package never depends on it.
- `src/packages/ui/` (`@resumd/ui`, private, never published): the shared
  React components, every shadcn/ui component (Base UI, Tailwind v4) and
  the hooks they use, plus the theme in `src/styles/globals.css`. Like
  core, its `exports` map serves the source:
  `import { Sidebar } from "@resumd/ui/components/sidebar.tsx"`. Its own
  files import each other by that package name too, as shadcn's monorepo
  layout expects. `globals.css` has an `@source` that makes Tailwind scan
  the package's components, so an app imports the stylesheet with one
  line: `@import "@resumd/ui/styles/globals.css";`. To add a shadcn
  component, run `bunx shadcn@latest add <name>` from `src/apps/web/`; the
  `components.json` there sends it to this package.
  `shadcn` itself is not a dependency: `src/styles/shadcn.css` is a local
  copy of its `tailwind.css`. If `add` puts `shadcn` back in
  `package.json`, remove it.
- An app (`src/apps/<name>/`) adds `"@resumd/core": "workspace:*"` (and
  `"@resumd/ui": "workspace:*"` for a React app) to its `dependencies` and
  imports them the same way. Its `src/components/` holds only that app's
  own components, such as the web app's `markdown-editor.tsx`.

Two layers, on shared utilities:

- `src/packages/cli/src/cli/`: the CLI engine. It knows nothing about resumes or letters.
  - `define-tool.ts`: `defineTool({ id, platform?, title, description,
    options, preflight?, run })` turns one declaration into the menu prompts,
    the usage line and the argument parser, so the menu and
    `bun run cli <tool>` can't drift. Each option is declared once, keyed by
    flag, with a `kind` (`Path`, `Text`, `List`, `Choice`), `required`,
    optional `default(answers)`, path rules or `choices`. A `Choice` is a
    select in the menu, rejected in the tool arguments unless it's one of
    `choices`, and `run` gets the union of its values. A `Text` option can
    add a Zod `schema`, checked at the prompt and in the tool arguments, and
    `secret: true`, which types it hidden and prints it as `••••••••`.
  - `platform` is a label, not a type: the menu's first level lists each
    platform in order of first appearance, then the tools without one, then
    Exit; picking a platform lists its tools, then Back and Exit. Nothing
    else about a tool depends on it.
  - `prompt.ts` (answers → tool arguments, checking paths and schemas as
    typed), `run-cli.ts` (`runCli`: a tool by id, or the two-level menu;
    reads the saved settings first; `PromptCancelled`),
    `types.ts` (`OptionKind`, `ToolDependencies`, `CliDependencies`, …).
  - `index.ts` is the entry point and the registry: the only file that
    touches the real terminal, network, clock and file system, and the one
    place each platform's tool list is spread in.
  - A tool's `run(values, dependencies)` gets `ToolDependencies`:
    `workingDirectory`, `environmentVariables`, `fetch`, `newId`, `today`,
    `now`, `readFile`, `exists`, `writeFile`, `settingsFile`,
    `writePrivateFile` (readable only by the user), `log`, `logError`.
  - `preflight(environmentVariables)` returns a reason string when a tool
    can't run (e.g. missing API key); the menu lists it as disabled.
  - Exit codes: `0` ok, `1` failure, `130` cancelled.
- `<platform>/`: a destination such as Reactive Resume, together with its
  tools; see Platform and Operation in `docs/GLOSSARY.md`. `index.ts`,
  `platform.ts` and `tools/` are in `src/packages/cli/src/<platform>/`, the rest
  in `src/packages/core/src/<platform>/`. It imports the CLI only for
  `defineTool` and its types.
  - `tools/`: one file per tool, holding everything only that tool uses:
    its title and description constants, its options, its `run` and its
    `defineTool(...)`, labelled with the platform. A tool file exports only
    the tool.
  - `platform.ts` exports the platform label (`PLATFORM`) that every tool
    file imports. Tool files never import from `index.ts`, which imports
    them, so the import cycle can't leave `PLATFORM` uninitialised.
  - `index.ts` imports the tools from `tools/` and exports their list
    (`RX_RESUME_TOOLS`), Connect first. It declares no tool itself.
  - `types.ts` and `schema.ts` hold what the tools and operations share.
  - `api/`: the client, the settings Connect saves, and the API's schemas
    and types.
  - `operations/<thing>/`: create, update and delete, as functions that take
    the client. They never read tool arguments, files or `process`.
- `resume-md/`: the `Resume.md` parser (in core), shared by any platform,
  and the tools (in cli) that need no platform (`RESUME_MD_TOOLS`), such as `example-resume`.
  Its tools follow the same layout: one file each in `tools/`, imported
  and listed by `index.ts`.
- Reactive Resume and `resume-md/` still declare their tools in `index.ts`.
  Move a tool into `tools/` when you next change it.

Both layers sit on `src/packages/core/src/utils/`: generic helpers (strings, records, Markdown,
Zod) that know nothing about resumes, letters or the CLI. It imports only
Node built-ins and libraries, never `src/packages/cli/` or a domain folder. One file
per topic (`string.ts`, `record.ts`, `markdown.ts`, `schema.ts`), tests
colocated. A helper belongs here once two folders use it; a helper only one
platform or tool uses goes in that folder's `utils.ts`.

| Folder       | Role |
| ------------ | ---- |
| `resume-md/` | `parser.ts` (only `parseResumeMd`: reads Resume.md once into typed logical lines, see `docs/GLOSSARY.md`; `classifyLine` is the only place that decides a line's kind), `schema.ts` (Zod validation), `types.ts`. `index.ts` (`example-resume`, `RESUME_MD_TOOLS`), `example.ts` (Jane Doe's Resume.md, as a string). `index.test.ts`: `example-resume` through its tool arguments, with in-memory files |
| `rx-resume/` | The Reactive Resume platform. `index.ts` (`connect-rx-resume` and the seven document tools, `RX_RESUME_TOOLS`), `types.ts` (cover-letter text and letter fields), `schema.ts` (`AddressSchema`, `CoverLetterIdSchema`, the letter `.md` schemas). `api/`: `client.ts` (`RxResumeApiClient` with editor links and `checkApiKey`, `RxResumeApiError`), `settings.ts` (`isConnected`, `settingsFor`, `replaceSavedSettings`, `connectRxResume(environmentVariables, fetch, apiCallLog)`), `schema.ts` (API shapes), `types.ts`. `operations/resume/`: `index.ts` (`createResume`, `updateResume`, `previewResumeUpdate`, `deleteResume`), `mapping.ts` (ResumeMd → API `data`, keeping hidden items and what matched stored items hold), `changes.ts` (`compareSections`, `assertNoSectionEmptied`), `layout.ts`. `operations/cover-letter/`: `index.ts` (create, update, delete), `parser.ts`. `index.test.ts`: every tool through its tool arguments, with `recordingFetch`, in-memory files and a stand-in for the Markdown export |
| `json-resume/` | The JSON Resume platform, with no Connect. `index.ts` (`JSON_RESUME_TOOLS`, importing the tools), `platform.ts` (`PLATFORM`), `tools/` (`generateResumeOptions.ts`: `generate-json-resume`; `exportCvOptions.ts`: `export-cv`), `mapping.ts` (ResumeMd → resume.json), `schema.ts` / `types.ts` (`JsonResume`: one JSON object), `typst/` (`pdf.ts`: `renderProPdf`, Typst, no browser; `pro.typ`, the pro theme's print design; Source Serif 4 under OFL in `fonts/`), `jsonresume-theme-pro.d.ts`. `index.test.ts`: both tools through their tool arguments, with in-memory files and the real Typst compiler |
| `utils/`     | `string.ts` (`slugify`, `splitList`), `record.ts` (`omitUndefined`, `pickNonEmptyStrings`, `fillDefaults`), `markdown.ts` (`splitSections`), `schema.ts` (`FieldProblem`, `requiredText`, `firstIssue`, `parseOrThrow`), `error.ts` (`describeCaught`), `types.ts` (`ValueOf`, `DefaultEntry`, `EnvironmentVariables`, `FetchFunction`) |

Data flow: `Resume.md` → `create-resume` / `update-resume` →
`createResume` / `updateResume` → `parseResumeMd` (Zod-validated; errors name
paths like `jobs[2].role: required`) → `applyResumeMd` →
`assertNoSectionEmptied` (updates only) → Reactive Resume API. A
cover-letter `.md` → `create-cover-letter` / `update-cover-letter` →
`parseCoverLetter` (`## Recipient`, `## Letter`, `## Sign-off`; errors like
`signOff: required`) → the request, checked against the API's schema →
the cover-letter endpoints.

Gotchas:

- `resume-md/` is not a platform: it holds the `Resume.md` parser that
  `rx-resume/operations/resume/` imports, and the tools that need no
  platform.
- `parseResumeMd` reads both the hand-written format and Reactive Resume's
  Markdown export, except that bullets are always `- text`: a `• ` line throws.
  The export holds only visible content, so `update-resume` must keep what it
  can't show; see `docs/resume-md.md`.
- The CLI tests that drive the menu, argument parsing, prompts and `runCli` live
  in one file, `src/packages/cli/src/cli/cli.test.ts`, with their doubles (fake prompter,
  harness, `withRecordedRuns`). They use the Reactive Resume tools, so
  removing that platform means pointing them at another one.
- Settings: `RXRESUME_API_KEY`, `RXRESUME_API_URL`, `RXRESUME_APP_URL`,
  optional `RXRESUME_DEBUG` (logs every API call to stderr, never the key).
  `connect-rx-resume` tests the key, then saves the first three to
  `~/.config/resume-tools/.env` (mode 600), replacing only its own lines.
  `runCli` reads that file with `parseEnv` and lays `process.env` over it:
  shell variables, then a `.env` in the current folder (only under Bun,
  which loads it; the npm build runs on Node), then the saved file. An empty value never hides a saved one.
- `.gitignore` blocks every `*.md` except `README.md`, `docs/`, `AGENTS.md`,
  `CLAUDE.md` and `.agents/skills/`.
- Skills and hooks live in `.agents/` (`skills/<name>/`, `hooks/`), but
  Claude Code reads neither there: it loads skills only from `.claude/skills/`
  and hooks only from `.claude/settings.json`. So each skill has a symlink
  `.claude/skills/<name> -> ../../.agents/skills/<name>`, and
  `.claude/settings.json` runs the hook scripts by their `.agents/hooks/`
  path.
- `export-cv`'s PDF comes from Typst (`@myriaddreamin/typst-ts-node-compiler`,
  a native module with a prebuilt binary per platform), never a browser. It
  can't be bundled, so `resumd-cli`'s build marks it external (it stays in
  resumd-cli's `dependencies`, which `knip.jsonc` tells knip to accept) and
  copies `pro.typ` and `fonts/` from core's `src/json-resume/typst/` to
  `src/packages/cli/dist/`, next to `cli.js`. `typst/pdf.ts` finds them
  next to itself with `new URL("./pro.typ", import.meta.url)` and
  `"./fonts/"`: beside the module in core, and beside `dist/cli.js`, which
  inlines it, in the build.
  These are program files, not the user's, so they're read directly rather
  than through `ToolDependencies`. The HTML comes from `jsonresume-theme-pro`,
  pinned to exactly `0.2.0` and inlined into `dist/cli.js`.
- Gitignored personal data: `resume/RxResume/Resume.json`, `*.base64.txt`,
  `*.pdf`, `*.docx`, `.env*`.

## Conventions

[docs/coding-standards.md](docs/coding-standards.md) holds the TypeScript
rules (types, enums, strings, loops, async, errors, logging, comments); where
it and this list differ, it wins.

- Zod schemas live in each folder's `schema.ts`; infer data types with
  `z.infer` in `types.ts`. Hand-write types only for non-data (options, clients).
- Fixed value sets (option kinds, environment variable names, API values) are
  `enum`s with `UPPER_CASE` keys, never `as const` objects. Strings are
  constants at the top of the file, not written inside functions.
- Explicit parameter and return types. Only shared functions get JSDoc, with
  `@param`, `@returns`, `@example`, and `@throws` where relevant.
- Inject dependencies (`fetch`, `environmentVariables`, `workingDirectory`, the
  clock, file reads) through `ToolDependencies` rather than reading globals.
- No ternaries: use `if`/`else` (early returns) or `switch`.
- Throw a `ResumdError` (`src/packages/core/src/utils/error.ts`) with a message that says what
  went wrong and what to do, and pass the underlying error as `cause`.
  Subclasses such as `PromptCancelled` (Ctrl+C) and `RxResumeApiError` (the
  API's `status` and `code`) exist only where callers tell them apart.
- Descriptive names, readable at a glance:
  - No `stub`, single-letter (including callback parameters and mapped-type
    keys) or catch-all names (`context`, `given`).
  - No abbreviations a reader has to decode (`argv`, `ctx`, `env`, `cwd`,
    `md`, `deps`, `Fn`, `Idx`): name what the value is for, e.g.
    `toolArguments`, `environmentVariables`, `workingDirectory`, `markdown`.
  - Name what a request, response, body or parse result carries, not its
    mechanism: `newLetter`, `changes`, `httpResponse`, `resumeMd`, not
    `body`, `request`, `response`, `parsed` or `config`.
  - Domain names follow `docs/GLOSSARY.md`, and Reactive Resume's words
    stay inside the `rx-resume/` folders.
  - The CLI's terms (spec, option, tool arguments, answers, values,
    dependencies) are defined at the top of `src/packages/cli/src/cli/types.ts`.
- Tests: Vitest, colocated as `foo.test.ts`. No `mocks.ts` or fixture files:
  each test file declares its own doubles and synthetic data (Jane Doe, Acme
  BV, never a real resume or letter), and tests that would share them live in
  one file per surface. Write the test first. CLI tests use the registered
  tools, never tools built for the test (`withRecordedRuns` swaps only a
  tool's `run`).
- TDD: before writing any test, load the `tdd` skill
  (`.agents/skills/tdd/`), confirm the seams under test with the user, then
  work one red → green slice at a time. No logic without a failing test
  first. A hook (`.agents/hooks/tdd-gate.sh`) denies edits to `*.test.ts`
  until the skill is loaded in the session.
- Browser debugging: never start or connect to a Chrome or Firefox remote
  debugging session (such as the `chrome-devtools` tools) unless the user asks
  for it. Check changes with tests, typecheck and lint, and say what still
  needs a look in the browser.

## Adding a tool or a platform

Follow [docs/adding-tools.md](docs/adding-tools.md): where a new tool's
file goes, how it's tested and listed, and how to remove a platform.
