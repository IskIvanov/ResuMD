To install dependencies:
```sh
bun install
```

To run:
```sh
bun run dev
```

open http://localhost:3000

## Logs

Logging is off until `LOG_LEVEL` is set; until then nothing is logged, errors
included. When on, the server logs one line per request with
[pino](https://getpino.io): method, path, status and time. A 2xx or 3xx logs at `info`, a 4xx at `warn` and a 5xx at
`error`, with the error and its stack. Request and response bodies are never
logged, since they hold the resume.

At `debug`, a resume that fails validation also logs the error and its stack,
listing each field that failed. One such error, a `• ` bullet, quotes that
line of the resume.

`LOG_LEVEL` sets the lowest level shown: `debug`, `info`, `warn`, `error` or
`silent` (the default). Set it in `.env` or per run:

```sh
LOG_LEVEL=warn bun run dev
```

`bun run dev` formats the lines with `pino-pretty`; run `bun run src/index.ts`
for the raw JSON.

## Database

Saved resume versions live in Postgres, through [Drizzle](https://orm.drizzle.team).
The tables are in `src/db/schema.ts`, the connection in `src/db/client.ts`, the
queries in `src/db/queries/`.

First-time setup, from this folder, with Postgres running:

```sh
createdb resumd
cp .env.example .env
bun run db:migrate
```

To change a table, edit `src/db/schema.ts`, then:

```sh
bun run db:generate   # writes a migration to drizzle/; review its SQL
bun run db:migrate    # applies it to DATABASE_URL
```

Commit the whole migration folder, and never edit one a database has run.

To browse and edit the rows, start Drizzle Studio from this folder:

```sh
bun run db:studio
```

It reads `DATABASE_URL` from `.env`, like the other `db:` scripts, and
prints a link to https://local.drizzle.studio; open it to see the tables.
The studio listens on port 4983; pass `--port` for another one
(`bun run db:studio --port 5000`). Stop it with Ctrl+C.
