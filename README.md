# pixel-rules

Modular frontend design rules for AI agents. The knowledge base is split so an agent can load two or three short files for the screen it is building — a preset, a layout, a component — instead of one giant style guide.

`pixel-rules` ships that knowledge base and a zero-dependency installer. Running it copies the rules into `.agents/pixel-rules/` in the current project. Other files under `.agents/` are left alone. Node.js 18 or newer is enough; there is no build step and no runtime dependency.

## Knowledge base

Start at `index.md`. It has the always-on rules, a routing table ("if you are building X, read these files"), and the default tokens. Presets do not mix: pick one aesthetic and keep its spacing, radius, and hierarchy even when you swap brand colors.

| Path | What an agent loads it for |
|---|---|
| `index.md` | Routing table, workflow, default tokens |
| `foundations/` | Color, type, spacing, elevation, motion, internationalization |
| `aesthetics/` | One visual preset per file (SaaS, dev tool, editorial, startup, commerce, bento) |
| `layouts/` | Heroes, navigation, landing flow, dashboards, pricing, auth and onboarding, settings, articles |
| `components/` | Buttons, cards, forms, tables, overlays |
| `workflow/` | Agent process: keeping `.agents/memory/` current, coding guidelines |
| `anti-patterns.md` | Final review: generic AI-UI mistakes and the fix for each |
| `sources.md` | Dribbble and reference links behind the presets |

Each file is about 60–140 lines so a few of them fit in context together. Tailwind CSS v4 `@theme` syntax is shown, with v3 notes inline.

## Install

From this GitHub repository:

```bash
npx github:cy-r0x/pixel-rules
```

Private repository over SSH (uses your existing git credentials):

```bash
npx git+ssh://git@github.com/cy-r0x/pixel-rules.git
```

After the package is published to npm:

```bash
npx pixel-rules
```

All three run the same installer in the current working directory.

## CLI

```text
pixel-rules [options]
```

| Flag | Behavior |
|---|---|
| `--dir <path>` | Install into `<path>` instead of `.agents/pixel-rules` |
| `--force` | Overwrite bundled files that differ from the copy on disk |
| `--dry-run` | Print what would change and write nothing |
| `--list` | Print each bundled rule path and exit |
| `--version` | Print the package version and exit |
| `--help` | Show usage, including re-run behavior |

Re-runs are non-destructive. Files that already match are left untouched, missing files are added, and files you edited are kept. `--force` replaces those edited files with the bundled copies. Extra files you added inside the target directory are never deleted, and nothing else in `.agents/` is modified.

A normal install prints how many files were written, the target path, and a reminder to point your agent at the index:

```text
Installed 30 files into .agents/pixel-rules.

Tip: reference .agents/pixel-rules/index.md in your agent instructions.
```

## Installed layout

```text
.agents/pixel-rules/
├── index.md
├── anti-patterns.md
├── sources.md
├── foundations/
│   ├── color-systems.md
│   ├── typography.md
│   ├── spacing-and-grid.md
│   ├── elevation-and-borders.md
│   ├── motion-and-polish.md
│   └── internationalization.md
├── aesthetics/
│   ├── clean-saas.md
│   ├── dark-dev-tool.md
│   ├── editorial-minimal.md
│   ├── bold-startup.md
│   ├── ecommerce-luxury.md
│   └── bento-product.md
├── layouts/
│   ├── hero-sections.md
│   ├── navigation-and-footers.md
│   ├── landing-page-flow.md
│   ├── dashboards-and-apps.md
│   ├── pricing-and-conversion.md
│   ├── auth-and-onboarding.md
│   ├── settings-and-profile.md
│   └── articles-and-prose.md
├── components/
│   ├── buttons-and-actions.md
│   ├── cards-and-containers.md
│   ├── forms-and-inputs.md
│   ├── tables-and-data.md
│   └── overlays-and-feedback.md
└── workflow/
    ├── project-memory.md
    └── coding-guidelines.md
```

## Tell an agent to use it

Add something like this to the project's agent instructions (`AGENTS.md`, a Cursor rule, or the system prompt):

```text
Before writing or reviewing UI, read .agents/pixel-rules/index.md and follow its routing table. Load only the 2–3 files it names for this task. Keep a single preset. Before you finish, check the result against .agents/pixel-rules/anti-patterns.md.
```

## Development

```bash
npm test
```

`npm test` runs `node --test`. The suite covers the installer flags, re-run behavior, and the packed tarball.
