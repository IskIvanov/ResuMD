To install dependencies:
```sh
bun install
```

To run:
```sh
bun run dev
```

open http://localhost:3000

## Database

Saved resume versions live in Postgres, through [Drizzle](https://orm.drizzle.team).
The tables are in `src/db/schema.ts`, the connection in `src/db/client.ts`.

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
