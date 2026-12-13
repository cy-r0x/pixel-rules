# pixel-rules

Design rules that make AI coding agents build better-looking, more usable frontends.

AI agents left alone tend to produce the same generic UI: purple gradients, emoji icons, invented stats, cramped spacing, missing loading and error states. pixel-rules gives them a short, specific rulebook to follow instead: one visual preset, real spacing and type scales, layout patterns for common pages, component specs, and a final checklist of mistakes to fix. See the [example](#example-with-and-without-pixel-rules) below for the difference on a real build.

It works with any agent that can read files in your project: Claude Code, Cursor, Codex, Copilot and others. One command copies the rules into `.agents/pixel-rules/`, then you tell your agent to read them.

pixel-rules is public and free to use under the [MIT License](LICENSE). Installing it needs only Node.js 18 or newer: no account, no token, no build step and no runtime dependency.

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

## Example: with and without pixel-rules

Two Vite + TypeScript projects were given the same prompt:

> Create a complete, modern winter products e-commerce website with a premium, elegant, and visually stunning design. Include only the Homepage, Login, Sign Up, and Reset Password pages.

Both projects had the same agent instructions (`CLAUDE.md` coding guidelines and project memory). The only difference: one had pixel-rules installed in `.agents/pixel-rules/`, with its `CLAUDE.md` pointing at `index.md` and the `ecommerce-luxury` preset. Each project was built in a single run.

Screenshots are 1440 × 900 (desktop) and 390 × 844 (mobile), taken with reduced motion on, so the snowfall animation in the version without pixel-rules is off.

### Homepage

| Without pixel-rules | With pixel-rules |
|---|---|
| ![Homepage without pixel-rules](docs/example/without/home.jpg) | ![Homepage with pixel-rules](docs/example/with/home.jpg) |
| ![Mobile homepage without pixel-rules](docs/example/without/home-mobile.jpg) | ![Mobile homepage with pixel-rules](docs/example/with/home-mobile.jpg) |

Full-page screenshots: [without](docs/example/without/home-full.jpg) · [with](docs/example/with/home-full.jpg)

### Login

| Without pixel-rules | With pixel-rules |
|---|---|
| ![Login without pixel-rules](docs/example/without/login.jpg) | ![Login with pixel-rules](docs/example/with/login.jpg) |

### Sign up

| Without pixel-rules | With pixel-rules |
|---|---|
| ![Sign up without pixel-rules](docs/example/without/signup.jpg) | ![Sign up with pixel-rules](docs/example/with/signup.jpg) |
| ![Mobile sign up without pixel-rules](docs/example/without/signup-mobile.jpg) | ![Mobile sign up with pixel-rules](docs/example/with/signup-mobile.jpg) |

### Reset password

| Without pixel-rules | With pixel-rules |
|---|---|
| ![Reset password without pixel-rules](docs/example/without/reset-password.jpg) | ![Reset password with pixel-rules](docs/example/with/reset-password.jpg) |

### What changed

| | Without pixel-rules | With pixel-rules | Rule behind it |
|---|---|---|---|
| Visual direction | Navy and gold gradients, pill buttons, a floating product card in the hero | Warm off-white, light serif headings, small tracked uppercase labels, square buttons | One preset, no mixing: `aesthetics/ecommerce-luxury.md` |
| Product imagery | Line-drawn garment icons on gradient tiles | Product and lifestyle photography in every category, product card and auth panel | Show the real product: `layouts/hero-sections.md`, `anti-patterns.md` |
| Social proof | "4.9 · 2,184 reviews" on the hero card and three named testimonials, all invented | None, because the prompt supplied none | No invented stats or logos: `index.md` rule 9 |
| Sign up | Full name, email, password, confirm password, required terms checkbox; the form runs past the 900px desktop viewport | Email and password only, live password checklist, no confirm field, terms as a line under the button, marketing opt-in optional | Ask for the minimum: `layouts/auth-and-onboarding.md` |
| Auth layout | Split screen with a decorative gradient panel; Google and Apple buttons on login | Split screen with a full-height photo and one line of copy; email only | Split screen with a real visual: `layouts/auth-and-onboarding.md` |
| Focus | Email field not focused on load | Email field focused on load with a visible focus ring | Autofocus the first field; visible `focus-visible` ring |

Both versions are usable sites. The version without pixel-rules is the familiar AI-generated look: gradients, icon art and made-up numbers. The version with pixel-rules follows one preset from top to bottom and uses real content. Photos in the version with pixel-rules load from Unsplash.

## Install

Run this in the root of your project:

```bash
npx github:cy-r0x/pixel-rules
```

It installs straight from the public GitHub repository. Once the package is published to npm, this shorter command will work too:

```bash
npx pixel-rules
```

Both run the same installer in the current working directory. Other files under `.agents/` are left alone, except in React and Next.js projects (see below).

### As an agent skill

pixel-rules is also a skill for Vercel's [`skills` CLI](https://github.com/vercel-labs/skills), which installs into the skill folder of each agent it finds (Claude Code, Cursor, Codex, Copilot and others):

```bash
npx skills add cy-r0x/pixel-rules
```

Add `-g` to install it for your user instead of one project. As a skill, the agent loads pixel-rules on its own when a task involves UI, so you don't need to edit your agent instructions. This route installs only pixel-rules; the Vercel React skills below come only with the `npx github:cy-r0x/pixel-rules` installer.

### React and Next.js projects

If the `package.json` in the current directory depends on `next` or `react`, the installer also adds four agent skills from Vercel ([vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills), MIT):

| Skill | What it adds |
|---|---|
| `vercel-react-best-practices` | React and Next.js performance rules from Vercel Engineering |
| `vercel-composition-patterns` | Component composition patterns that avoid boolean-prop sprawl |
| `web-design-guidelines` | UI review against Vercel's Web Interface Guidelines |
| `vercel-react-view-transitions` | Page and element transitions with React's View Transition API |

It runs Vercel's `skills` CLI for you: `npx skills add vercel-labs/agent-skills --skill <missing skills> -y`. That CLI downloads the skills, writes them to `.agents/skills/`, links them for the agents it finds in the project (for example `.claude/skills/`), and records them in `skills-lock.json`. Skills already in `.agents/skills/` or `.claude/skills/` are skipped, so re-runs don't reinstall them. If the step fails, the rules stay installed and the command to run yourself is printed.

Pass `--no-react-skills` to skip this step.

## CLI

```text
pixel-rules [options]
```

| Flag | Behavior |
|---|---|
| `--dir <path>` | Install into `<path>` instead of `.agents/pixel-rules` |
| `--force` | Overwrite bundled files that differ from the copy on disk |
| `--dry-run` | Print what would change and write nothing; in React projects, prints the skills command it would run |
| `--no-react-skills` | Don't install Vercel's React skills in React and Next.js projects |
| `--list` | Print each bundled rule path and exit |
| `--version` | Print the package version and exit |
| `--help` | Show usage, including re-run behavior |

Re-runs are non-destructive. Files that already match are left untouched, missing files are added, and files you edited are kept. `--force` replaces those edited files with the bundled copies. Extra files you added inside the target directory are never deleted, and nothing else in `.agents/` is modified apart from the Vercel skills in React and Next.js projects.

A normal install prints how many files were written, the target path, and a reminder to point your agent at the index:

```text
Installed 31 files into .agents/pixel-rules.

Tip: reference .agents/pixel-rules/index.md in your agent instructions.
```

## Installed layout

```text
.agents/pixel-rules/
├── index.md
├── SKILL.md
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

## License

[MIT](LICENSE)
