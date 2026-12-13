# Add three always-apply rules: icon packs, Google Fonts loading, data-fetch states

## Goal
Add three rules to the KB's always-apply Quick-start list in `rules/index.md`, and put the details in the files agents already load:
1. Never use emoji, Unicode symbols or ASCII art as icons; always use an icon pack.
2. Fonts come from Google Fonts: `next/font/google` in Next.js projects, the Google Fonts CDN `<link>` everywhere else. Never local font files.
3. Every API call / data fetch renders four states: loading, empty, error, data.

## Context
- Read first: `rules/index.md`, `rules/anti-patterns.md`, `rules/foundations/typography.md`, `rules/components/overlays-and-feedback.md`, `rules/aesthetics/bold-startup.md`.
- Change only those five files. No new files, so `test/cli.test.mjs` and `README.md` need no change.

## Constraints
- Match KB style: terse imperative, tables over prose, Tailwind classes in `inline code`, code in fenced blocks (typography.md uses `~~~` fences; keep that in that file).
- Every rule file must stay 60–140 lines (tests enforce ≥ 60 lines and ≥ 3500 bytes; KB convention caps at ~140).
- Do not use emoji anywhere. Unicode symbols may appear only as quoted examples of what is banned.
- Surgical: don't reword unrelated lines.
- Font decision (user, 2026-12-13): Next.js → `next/font/google` (preferred). Any other stack, including React without Next.js (Vite, CRA), Vue, Svelte, Astro, plain HTML → Google Fonts CDN `<link>`. Banned: font files in the repo (`.woff2` in `public/`), hand-written `@font-face`, `@fontsource/*` packages.
- Fetch states (user, 2026-12-13): four states, error included.

## Steps

1. **`rules/index.md` — Quick-start rules.** Insert three rules after rule 9 and renumber "Finish with" from 10 to 13:
   ```
   10. **Icons from one icon pack** (Lucide, Heroicons, Phosphor or Tabler) as SVG components. Never emoji, Unicode symbols (`✓ ★ → •`) or ASCII art as icons.
   11. **Fonts from Google Fonts**: Next.js → `next/font/google`; any other stack → Google Fonts CDN `<link>` with `preconnect` and `display=swap`. Never local font files (`foundations/typography.md`).
   12. **Every API call or data fetch renders four states**: loading, empty, error, data (`components/overlays-and-feedback.md`).
   13. **Finish with** `anti-patterns.md` final self-review.
   ```
   Change nothing else in the file.

2. **`rules/foundations/typography.md`.**
   - In the `## Setup (Tailwind v4)` section, delete only the sentence `Load only weights used (Next.js: \`next/font/google\` with \`display: "swap"\`, \`variable\` fonts preferred).` Keep the rest of that line (`Classes: ... Add \`antialiased\` to body.`) and the Tailwind v3 line.
   - Add a new section `## Loading fonts (Google Fonts only)` directly after the Setup section, before `## Do / Don't`:
     - Table `| Project | Load with |`:
       | Next.js (App or Pages Router) | `next/font/google`: downloads at build, self-serves, no layout shift |
       | Anything else: React + Vite, Vue, Svelte, Astro, plain HTML | Google Fonts CDN `<link>` in the document `<head>` |
     - Line: Never: font files committed to the repo (`.woff2` in `public/`), hand-written `@font-face`, `@fontsource/*` packages, or CSS `@import` of the font URL (blocks rendering).
     - `### Next.js` with this snippet (`~~~tsx` fence):
       ```tsx
       // app/layout.tsx
       import { Inter, Plus_Jakarta_Sans } from "next/font/google";

       const inter = Inter({ subsets: ["latin"], display: "swap", variable: "--font-inter" });
       const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["600", "700"], display: "swap", variable: "--font-jakarta" });

       export default function RootLayout({ children }: { children: React.ReactNode }) {
         return (
           <html lang="en" className={`${inter.variable} ${jakarta.variable}`}>
             <body className="font-sans antialiased">{children}</body>
           </html>
         );
       }
       ```
       Then a `~~~css` block:
       ```css
       @theme inline {
         --font-sans: var(--font-inter), ui-sans-serif, system-ui, sans-serif;
         --font-display: var(--font-jakarta), var(--font-sans);
       }
       ```
       One line: use `@theme inline` because the value references a variable set by `next/font`.
     - `### Every other stack` with this snippet (`~~~html` fence):
       ```html
       <link rel="preconnect" href="https://fonts.googleapis.com">
       <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
       <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400..700&family=Plus+Jakarta+Sans:wght@600;700&display=swap" rel="stylesheet">
       ```
       Bullets: put it first in `<head>` (`index.html` for Vite); request only the weights you use (variable range `wght@400..700` or a list `wght@600;700`); always `display=swap`; family names in `@theme` match the Google Fonts names exactly (the existing Setup block already does).

3. **`rules/anti-patterns.md`.**
   - Replace row 6 with:
     `| 6 | Emoji, Unicode symbols (\`✓ ★ → •\`) or ASCII art as icons; mixed icon styles/strokes | Render differently per OS and font; no size, color or a11y control | One icon pack (Lucide, Heroicons, Phosphor or Tabler) as SVG components, \`size-5\`, stroke 1.5–2px; decorative icons \`aria-hidden="true"\`, icon-only buttons get \`aria-label\` |`
   - Replace row 27 with:
     `| 27 | API call or data fetch without loading, empty, error and data states | Render all four: skeleton, empty state with action, inline error with retry, data (\`components/overlays-and-feedback.md\`) |`
   - In `## Technical polish`, add a bullet:
     `- Local font files (\`.woff2\` in \`public/\`, hand-written \`@font-face\`, \`@fontsource/*\`): use \`next/font/google\` in Next.js, the Google Fonts CDN \`<link>\` elsewhere (\`foundations/typography.md\`).`
   - In `## Final self-review`, change item 10 to `10. Every data fetch handles loading/empty/error/data?` and append `11. Icons from one pack, no emoji or symbol icons? 12. Fonts via \`next/font/google\` or the Google Fonts CDN?` on the same line.

4. **`rules/components/overlays-and-feedback.md`.**
   - `Load when:` line: append `, data-fetching states` before the final period (or at the end if there is none).
   - Add a new section `## Data-fetching states` directly before `## Loading`:
     - Rule line: every component that calls an API or fetches data renders all four states. A fetch with only a data branch is unfinished.
     - Table `| State | When | Render |`:
       | Loading | First request in flight (> 300ms) | Skeleton matching the final layout (see Loading) |
       | Error | Request failed | Inline error with plain-language cause and Retry; keep user input |
       | Empty | Request succeeded, zero items | Empty state with headline and primary action (see Empty and error states) |
       | Data | Request succeeded with items | The content |
     - Snippet (```tsx fence):
       ```tsx
       if (isLoading) return <ListSkeleton rows={6} />;
       if (error) return <InlineError message="Couldn't load invoices." onRetry={refetch} />;
       if (!data?.length) return <EmptyState title="No invoices yet" action={<Button>Create invoice</Button>} />;
       return <InvoiceList items={data} />;
       ```
     - Bullets:
       - Check error before empty: a failed request is not an empty list.
       - Refetch or pagination keeps the current data visible with a small inline indicator; don't swap back to the skeleton.
       - Keep the container the same size across states to avoid layout shift.
       - Filtered or searched to zero results uses the "No results" pattern, not the first-use empty state.

5. **`rules/aesthetics/bold-startup.md`**, line 38. Replace
   `- Playful illustrations or emoji-like icons (stroke 2px, same ink color); no generic 3D blobs.`
   with
   `- Playful illustrations and icons from one icon pack (Phosphor \`fill\`/\`duotone\` or Lucide at stroke 2px), same ink color; no emoji, no generic 3D blobs.`

## Verification
- `wc -l rules/index.md rules/anti-patterns.md rules/foundations/typography.md rules/components/overlays-and-feedback.md rules/aesthetics/bold-startup.md` → each 60–140.
- `npm test` fails while `.agents/` exists in the repo root (a test asserts it doesn't). Run it as: `mv .agents /tmp/claude-1000/s/716910027308/scratchpad/agents-bak && npm test; mv /tmp/claude-1000/s/716910027308/scratchpad/agents-bak .agents` → 13 pass, 0 fail. Make sure `.agents/` is restored afterwards.
- `git diff --stat` → only the five files above.

## Progress
<!-- Subagents update this section only -->
- [x] 1
- [x] 2
- [x] 3
- [x] 4
- [x] 5

## Notes
<!-- Subagents: deviations, conflicts with the code, open questions, verification output -->
- Files changed: rules/index.md, rules/anti-patterns.md, rules/foundations/typography.md, rules/components/overlays-and-feedback.md, rules/aesthetics/bold-startup.md.
- Deviations: none. Data-fetching snippet uses a ```tsx fence (overlays file uses ~~~ elsewhere; plan said ```tsx).
- Verification: wc -l -> index 69, anti-patterns 64, typography 104, overlays 94, bold-startup 63 (all 60-140). npm test (with .agents moved out, restored after) -> 13 pass, 0 fail. git diff --stat -> only the five files, 72 insertions, 7 deletions.
