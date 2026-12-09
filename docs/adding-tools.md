# Adding and removing tools

Steps for adding a tool to `resumd` and for removing a platform. See
[AGENTS.md](../AGENTS.md) for the architecture and conventions these steps
rely on, and the [glossary](GLOSSARY.md) for Platform, Tool and Operation.

## Adding a tool

1. Declare it with `defineTool(...)` in its own file in
   `src/<platform>/tools/`, labelled with `PLATFORM` from
   `src/<platform>/platform.ts`. Keep its options, `run` and strings in that
   file. Then import it in `src/<platform>/index.ts` and append it to the
   platform's tool list. A tool that needs no platform leaves `platform` out,
   goes in `src/resume-md/tools/`, and is listed in `RESUME_MD_TOOLS` in
   `src/resume-md/index.ts`. `run` throws on failure, reads files with
   `dependencies.readFile` and prints with `dependencies.log`.
2. Put its API calls in `src/<platform>/operations/<thing>/index.ts`, as
   functions that take the client.
3. Test it first through its tool arguments (for Reactive Resume: `runTool` with
   `recordingFetch`, in `src/rx-resume/index.test.ts`; for a tool without a
   platform, `src/resume-md/index.test.ts`).
4. A new platform's tool list is spread into `tools` in `src/cli/index.ts`,
   before `RESUME_MD_TOOLS`, with a Connect tool first that saves its
   settings.

## Removing a platform

1. `rm -r src/<platform>`.
2. Drop its import and spread in `src/cli/index.ts`, and its `.env.example`
   variables.
3. If it was the platform `src/cli/cli.test.ts` drives, point those tests at
   another platform's tools.
4. `bun run typecheck && bunx vitest run` pass with nothing else changed.
