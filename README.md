# resumd
<p align="center">
    <img src="docs/assets/banner.png" width="600" alt="resumd">
</p>

Keep your resume and cover letters as Markdown files under version control, and
sync them to resume platforms through their APIs, or turn them into a ready
CV on your machine. One `Resume.md` syncs with every platform:
[Reactive Resume](https://rxresu.me) and [JSON Resume](https://jsonresume.org)
are supported, and Typst and React PDF are [planned](#planned).

## Demo

<p align="center">
    <img src="docs/assets/demo.gif" alt="bun run cli: writing the example Resume.md, then reading it in vi">
</p>

`bun run cli` opens the menu, picks Example resume, sets `--output` to
`Resume.md` and runs it. Then `vi` opens the new `Resume.md` and scrolls
through it, to show the Markdown you fill in.
The recording is [`docs/demo.tape`](docs/demo.tape): re-record it with
`bun run demo` (needs [VHS](https://github.com/charmbracelet/vhs): `brew bundle`).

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

## Documentation

- [Writing Resume.md](docs/resume-md.md): where it lives, what's required, the
  optional lines, Reactive Resume's export and what an update keeps.
- [Cover letters](docs/cover-letter.md): the cover-letter `.md`, the flags and
  what each tool prints.
- [Interactive CLI](docs/interactive-cli.md): how the menu, prompts, tool
  arguments and exit codes behave.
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

### Web UI (planned, not built yet)

> **Status: planned.** None of this works yet. `src/apps/web` holds only an
> empty Vite + React scaffold; use the CLI for now.

The plan is a minimal web app for editing `Resume.md` in the browser, on the
same `@resumd/core` parser as the CLI. It will have:

- **Editor (right):** a Markdown editor
  ([react-md-editor](https://github.com/uiwjs/react-md-editor)) whose toolbar
  shows on hover. A new CV will start from the example resume.
- **Control panel (left):** AI suggestions to accept or change, the edit
  history, and a PDF download (React PDF first).
- **Top bar:** search, open, close and create CVs, and download the current
  one.
- **Saving:** every save will run `parseResumeMd`. If it fails, a toast will
  name the line to fix and nothing will be saved; if it passes, the save will
  be stored as a new version in a local database table, so each write can be
  viewed or restored.
- **AI suggestions:** an LLM will turn your recent GitHub or GitLab activity
  into suggested bullets.
- **Components:** [shadcn/ui](https://ui.shadcn.com), shared as a
  `src/packages/ui` workspace package.

Planned order: editor and parser checks, then versioned saves and history,
then PDF download, then AI suggestions.

## Contributing

Bug reports, fixes, docs and new platforms are welcome. See
[CONTRIBUTING.md](docs/CONTRIBUTING.md) for how to report a bug, the checks a
change must pass and how to open a pull request.

## License

[MIT](LICENSE) © 2026 Iskren Ivanov
