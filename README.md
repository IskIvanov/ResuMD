# resumd
<p align="center">
    <img src="docs/assets/banner.png" width="600" alt="resumd">
</p>

Keep your resume and cover letters as Markdown files under version control, and
sync them to resume platforms through their APIs, or turn them into a ready
CV on your machine. One `Resume.md` syncs with every platform:
[Reactive Resume](https://rxresu.me) and [JSON Resume](https://jsonresume.org)
are supported, and Typst and React PDF are [planned](#planned).

## Preview

<p align="center">
    <img src="docs/assets/web-app.png" alt="The resumd web app: a timeline of saved versions, a Markdown editor and a live preview of Jane Doe's example resume">
</p>

The [web app](#web-app): your saved versions on the left, `Resume.md` in the
middle and its preview on the right.

## Who it's for

- Anyone who wants to keep a versioned CV or cover letter in Markdown: one
  plain-text source, a git diff for every change, and a designed resume on
  whichever platform you use when you need to send one.
- [Obsidian](https://obsidian.md) users who already write in Markdown and want
  their CV and cover letters in the same vault.

## Platforms

A platform is a resume builder the tools write to. Each one has its own section
below with what it needs, its settings and its tools, and each is connected on
its own: connecting one never touches another. The menu asks for a platform
first, then lists only that platform's tools.

### Reactive Resume

[Reactive Resume](https://rxresu.me) is an open-source resume builder, used at
rxresu.me or self-hosted.

- **Needs:** an API key from your Reactive Resume account's settings.
- **Settings:** `RXRESUME_API_KEY`, `RXRESUME_API_URL` and `RXRESUME_APP_URL`,
  saved by `connect-rx-resume` (see `.env.example`).
- **Docs:** [Reactive Resume's Markdown export](docs/resume-md.md#reactive-resumes-markdown-export),
  [what `update-resume` keeps](docs/resume-md.md#what-update-resume-keeps) and
  [cover letters](docs/cover-letter.md).

| Tool                  | What it does                                                                                 |
| --------------------- | -------------------------------------------------------------------------------------------- |
| `connect-rx-resume`   | Tests your API key and saves it with your instance's address (`--address`, default `https://rxresu.me`). The other tools are unavailable until you connect. |
| `create-resume`       | Creates a resume from `Resume.md` and prints its id.                                         |
| `update-resume`       | Rewrites a resume from `Resume.md`, by id. Layout, template, picture and hidden items are kept; `--dry-run yes` shows the changes without saving. |
| `download-resume`     | Saves a resume as PDF, DOCX, ODT, JSON or Markdown.                                          |
| `delete-resume`       | Deletes a resume for good: moves it to Trash, then purges it.                                |
| `create-cover-letter` | Creates a cover letter from a `.md`, linked to a resume for the sender details and design.   |
| `update-cover-letter` | Rewrites a cover letter from its `.md`, by id.                                               |
| `delete-cover-letter` | Deletes a cover letter for good: moves it to Trash, then purges it.                          |

### JSON Resume

[JSON Resume](https://jsonresume.org) ([schema](https://jsonresume.org/schema))
is an open JSON standard for resumes, rendered by community themes.

- **Needs:** nothing. No account, no API key, no Connect step, and no browser:
  everything runs offline on your machine.
- **Themes:** `pro`, a typeset single-column serif theme from jsonresume.org's
  recommended list, ships with resumd and is always pre-selected. Its HTML is
  the theme's own; its PDF is typeset by [Typst](https://typst.app), bundled
  with resumd, following the theme's print design (Source Serif 4, A4).
  For any other theme, run JSON Resume's own CLI on the `resume.json`, e.g.
  `npx resumed render resume.json --theme jsonresume-theme-<name>`.

| Tool                   | What it does                                                                                     |
| ---------------------- | ------------------------------------------------------------------------------------------------ |
| `generate-json-resume` | Writes `Resume.md` as a `resume.json` that follows the schema (`--output` for another path).    |
| `export-cv`            | Renders a `resume.json` (`--resume`, default `resume.json`) as a CV in a theme (`--theme`, default `pro`): a PDF (`--format pdf`, the default) or an HTML page (`--format html`). |

Neither tool overwrites a file: pass `--output` to write somewhere else.

```bash
resumd generate-json-resume              # Resume.md → resume.json
resumd export-cv                         # resume.json → resume.pdf, theme pro
resumd export-cv --format html           # resume.json → resume.html
```

## Non-platform tools

These work on `Resume.md` alone and need no account or connection. The menu
lists them after the platforms.

| Tool             | What it does                                                                                      |
| ---------------- | ------------------------------------------------------------------------------------------------- |
| `example-resume` | Writes an example `Resume.md` to fill in (`--output` for another path). Never overwrites a file. |

## Quick start

Requires [Node.js](https://nodejs.org) 20 or later and, for Reactive Resume,
an API key from your account's settings.

```bash
npm install -g resumd-cli    # or run it once with: npx resumd-cli
resumd example-resume        # 1. writes Resume.md; fill in your details
resumd                       # 2. pick Reactive Resume, then Connect
resumd                       # 3. pick Reactive Resume, then a tool
resumd <tool> [flags]        # or run one tool directly
```

Connect tests your key, then saves it with your instance's address in
`~/.config/resume-tools/.env`, readable only by you, so every later run uses it
from any folder. Connect from the menu, where the key is typed hidden:
`connect-rx-resume --api-key …` leaves the key in your shell history. To change
the key, connect again; to disconnect, delete that file. A shell variable
overrides a saved setting.

The menu asks for each option and prints the matching direct command before
it runs. Without a terminal, `resumd` prints every tool's usage line.

### From source

Requires [Bun](https://bun.sh). `bun run cli` takes the place of `resumd`:

```bash
bun install
bun run cli example-resume
bun run cli                  # the menu
bun run cli <tool> [flags]   # one tool directly
```

Run from source, a `.env` in the current folder (see `.env.example`) also
overrides a saved setting, since Bun loads it.

## Web app

> **Status: in progress.** It runs from source only, on your own machine, and
> is not part of the `resumd-cli` package.

Edit `Resume.md` in the browser and keep every version you save. It uses the
same `@resumd/core` parser as the CLI.

- **Editor:** a Markdown editor with a live preview, formatting shortcuts and an
  **Example CV** button that replaces the text with the example resume (undo
  with Cmd/Ctrl + Z).
- **Checks as you type:** a toast says whether the text is a valid `Resume.md`,
  and if not, what to fix.
- **Save:** a valid resume is stored as a new version in your Postgres
  database. An invalid one is not saved.
- **Timeline:** the sidebar lists the saved versions by date, newest first.
  Selecting one only highlights it for now: opening it is [planned](#planned).

It needs [Bun](https://bun.sh) and a running [Postgres](https://www.postgresql.org).
Set up the server once, then start it:

```bash
bun install
cd src/apps/server
createdb resumd
cp .env.example .env      # set DATABASE_URL if your Postgres needs a password
bun run db:migrate
bun run dev               # the server, on http://localhost:3000
```

In a second terminal, start the web app and open the address it prints:

```bash
cd src/apps/web
bun run dev
```

The [server's README](src/apps/server/README.md) covers its logs, the database
and how to browse it with Drizzle Studio.

## Documentation

- [Writing Resume.md](docs/resume-md.md): where it lives, what's required, the
  optional lines, Reactive Resume's export and what an update keeps.
- [Cover letters](docs/cover-letter.md): the cover-letter `.md`, the flags and
  what each tool prints.
- [Interactive CLI](docs/interactive-cli.md): how the menu, prompts, tool
  arguments and exit codes behave.
- [Web app server](src/apps/server/README.md): logs, the database and its
  migrations.
- [Glossary](docs/GLOSSARY.md): the terms used across the code and docs.
- [AGENTS.md](AGENTS.md): architecture and conventions.
- [Adding and removing tools](docs/adding-tools.md): adding a tool or a
  platform, and removing a platform.
- [Working with an AI agent](docs/agentic-development.md): every change is
  built test-first with an agent, then committed and put up for review
  through the repo's skills.

## Planned

Two more platforms complete the CLI's set. Each one turns the same
`Resume.md` into a ready CV on your machine: no account, no API key and no
Connect step. Pick the platform, answer its questions, and the file is written.

- [Typst](https://typst.app): a fast typesetting engine that runs inside
  resumd. It renders `Resume.md` straight to a PDF in a fraction of a second,
  with no browser and nothing else to install, using a template that ships
  with resumd.
- [React PDF](https://react-pdf.org): builds the PDF in plain JavaScript from
  a template that ships with resumd. It's the lightest way to get a PDF with
  no browser, and the layout is resumd's own.

More tools without a platform:

- `example-cover-letter`: writes an example cover-letter `.md` to fill in,
  like `example-resume` does for `Resume.md`.

Next for the [web app](#web-app):

- **History:** open and restore a saved version from the timeline, with a short
  description on each entry.
- **PDF download:** from the browser, with React PDF first.
- **Managing CVs:** search, open, close and create them.

## Contributing

Bug reports, fixes, docs and new platforms are welcome. See
[CONTRIBUTING.md](docs/CONTRIBUTING.md) for how to report a bug, the checks a
change must pass and how to open a pull request.

## License

[MIT](LICENSE) © 2026 Iskren Ivanov
