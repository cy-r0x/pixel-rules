# pixel-rules

Design rules that make AI coding agents build better-looking, more usable frontends.

AI agents left alone tend to produce the same generic UI: purple gradients, emoji icons, invented stats, cramped spacing, missing loading and error states. pixel-rules gives them a short, specific rulebook to follow instead: one visual preset, real spacing and type scales, layout patterns for common pages, component specs, and a final checklist of mistakes to fix. See the [example](#example-with-and-without-pixel-rules) below for the difference on a real build.

It works with any agent that reads skills: Claude Code, Cursor, Codex, Copilot and others. One command installs the rulebook as the `pixel-rules` skill, and the agent loads it when a task involves UI.

pixel-rules is public and free to use under the [MIT License](LICENSE). Installing it needs Node.js (for `npx`): no account, no token, and no build step.

## Knowledge base

The rulebook is [`skills/pixel-rules/`](skills/pixel-rules/). Start at `index.md`. It has the always-on rules, a routing table ("if you are building X, read these files"), and the default tokens. Presets do not mix: pick one aesthetic and keep its spacing, radius, and hierarchy even when you swap brand colors.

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

In the project where you want the skill:

```bash
npx skills add cy-r0x/pixel-rules
```

Install it for every project on your machine:

```bash
npx skills add cy-r0x/pixel-rules -g
```

The [skills CLI](https://github.com/vercel-labs/skills) discovers `skills/pixel-rules/SKILL.md` and installs that folder for the agents it finds. A project install lands in `.agents/skills/pixel-rules/` and is linked for those agents (for example `.claude/skills/`). `-g` installs it for your user instead of one project. Paths inside the skill (`index.md`, `aesthetics/`, `anti-patterns.md`, and the rest) are relative to the skill folder, so they resolve in either place.

### React and Next.js

pixel-rules does not install other skills. React and Next.js projects can add Vercel's companion skills ([vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills), MIT) directly:

```bash
npx skills add vercel-labs/agent-skills
```

## Layout

```text
skills/pixel-rules/
├── SKILL.md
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

Agents that support skills load `SKILL.md` when a task involves UI. You can also add a line to the project's agent instructions (`AGENTS.md`, a Cursor rule, or the system prompt):

```text
Before writing or reviewing UI, follow the pixel-rules skill. Read its index.md and follow the routing table. Load only the 2–3 files it names for this task. Keep a single preset. Before you finish, check the result against anti-patterns.md.
```

## License

[MIT](LICENSE)
