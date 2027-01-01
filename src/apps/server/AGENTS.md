# AGENTS.md

A [Hono](https://hono.dev) app running on Bun. `createApp(logger, saveResumeVersion, listResumeVersions)` in `src/app.ts` builds it; `src/index.ts` default-exports it and Bun serves it directly. `src/logger.ts` holds the pino logger and the per-request log line; see "Logs" in `README.md`. Never log a body or headers: they hold the resume. Validation errors are logged at `debug` only, since they can quote a line of it.

## Run

- `bun install`
- `bun run dev` starts the server on http://localhost:3000 with hot reload. It is for humans; do not start it to check your work.
- `bun run db:studio` opens Drizzle Studio on the database in `DATABASE_URL`. It is for humans too; query through `src/db/queries/` or the tests instead.

## Hono CLI

Run `bunx hono --help` first, and use the CLI instead of a dev server.

## Docs

Fetch https://hono.dev/llms.txt to find the page, then fetch it with the `Accept: text/markdown` header, for example `curl -H "Accept: text/markdown" https://hono.dev/docs/guides/best-practices`.
