# AGENTS.md

Guide for any coding agent (and human) working in this repo. Claude-specific notes live in
`CLAUDE.md`, which imports this file.

## What this is

Personal portfolio and blog for Nurullah, built on the Payload CMS 3 **website template**
(`--website`). Visitors are employers and other developers. Everything a visitor reads is
edited in the Payload admin; components render CMS data and hold no page content.

Stack: Payload 3.89 · Next.js 16 (App Router, Turbopack) · React 19 · Postgres
(`@payloadcms/db-postgres`, schema **push** in dev, migrations in production) · Tailwind v4 · pnpm.

## Running it

Dev runs in Docker (`docker-compose.yml`):

- `portfolio_postgres`: Postgres on `localhost:5432` (db `portfolio`, user/pass `postgres`).
- `portfolio_payload`: `pnpm dev` on `localhost:3000`, repo mounted at `/app`.
- Start: `pnpm docker:dev:up` · stop: `pnpm docker:dev:down`.
- Logs: `docker logs --tail 50 portfolio_payload`.
- SQL: `docker exec portfolio_postgres psql -U postgres -d portfolio -c "<sql>"`.
- Uploads go to Supabase Storage when `SUPABASE_ACCESS_KEY_ID`, `SUPABASE_SECRET_ACCESS_KEY`,
  `SUPABASE_STORAGE_ENDPOINT`, `SUPABASE_REGION` and `SUPABASE_BUCKET` are all set (`.env.production`,
  see `src/plugins/storage.ts`). With none set they stay in `public/media`. Don't add them to
  `.env`: the files already uploaded locally aren't in the bucket.
- `.env` uses host `postgres`, which only resolves inside Docker. From the host, use the
  `docker exec` form above, not `psql $DATABASE_URL`.

## Checks before handing work back

```sh
pnpm lint                               # must pass, warnings count as errors
pnpm exec tsc --noEmit                  # must pass
pnpm exec prettier --check <changed files>
pnpm generate:types                     # after any collection/global/block/field change
pnpm test:int                           # vitest (tests/int)
pnpm test:e2e                           # playwright (tests/e2e), needs the app running
```

Say plainly what you verified and what you didn't (for example "type-checks, not viewed in a
browser").

## Where things are

| Area                                           | Path                                                                        |
| ---------------------------------------------- | --------------------------------------------------------------------------- |
| Pages collection (tabs: Hero, Content, SEO)    | `src/collections/Pages/index.ts`                                            |
| Page route, renders hero → blocks              | `src/app/(frontend)/[slug]/page.tsx`                                        |
| Layout blocks (config + component per block)   | `src/blocks/<Name>/{config.ts,Component.tsx}`                               |
| Block registry                                 | `src/blocks/RenderBlocks.tsx`                                               |
| Heroes (shared text and buttons: `HeroText`)   | `src/heros/{HighImpact,MediumImpact,LowImpact,PostHero}`                    |
| Header / Footer globals                        | `src/Header`, `src/Footer`                                                  |
| Icons: favicons, share image, admin logo       | `public/`, `src/components/Brand`                                           |
| ASCII section reveal                           | `src/components/AsciiReveal`                                                |
| Grid rails, section rules, x marks             | `src/components/Grid`, `src/app/(frontend)/styles/grid.css`                 |
| Logo letter intro (High impact hero)           | `src/components/NIntro`                                                     |
| 3D intro letter and its outlines               | `src/components/NIntro/{solidLetter,outlines}.ts`                           |
| Section blocks: journey, skills                | `src/blocks/{Journey,Skills}`                                               |
| Skills collection (picked by the Skills block) | `src/collections/Skills`                                                    |
| Shared section settings                        | `src/fields/sectionSettings.ts`, `src/components/Section`                   |
| Lime line down the left rail                   | `src/components/Grid/Thread.tsx`                                            |
| Design tokens                                  | `src/app/(frontend)/styles/{semantic,typography,motion,spacing,tokens}.css` |
| Generated types (do not hand-edit)             | `src/payload-types.ts`                                                      |
| Seed (admin "Seed" button)                     | `src/endpoints/seed`                                                        |

## Lint rules

`eslint.config.mjs` enforces the patterns below. Two hooks run it, so nobody has to remember:

- **Claude Code** (`.claude/settings.json`): after every `Edit` or `Write`, lint and prettier
  run on that file and errors go back to the agent. Fix them before moving on.
- **git** (`.githooks/pre-commit`): lint and prettier on staged files, then `tsc`. `pnpm install`
  turns it on (`git config core.hooksPath .githooks`).

| Enforced                                                            | Do this instead                                     |
| ------------------------------------------------------------------- | --------------------------------------------------- |
| `../` or `src/` import paths                                        | `@/…` (`./` is fine for siblings)                   |
| `next/image`, `<img>`                                               | `Media` from `@/components/Media`                   |
| Raw hex, default Tailwind palette (`red-500`)                       | Design tokens (`bg-brand-blue`, `text-destructive`) |
| Literal text in JSX anywhere visitors see it                        | A CMS field                                         |
| `export default` in blocks and heroes                               | Named export                                        |
| Block config without `interfaceName`                                | Set it                                              |
| `scroll` / `wheel` listeners                                        | CSS `animation-timeline`                            |
| `overflow-hidden` on `AsciiReveal`                                  | Leave it off                                        |
| Type imports without `import type`                                  | `import type`                                       |
| `any`, `@ts-ignore`, `@ts-nocheck`, unused variables, `console.log` | Real types; `_` prefix; `console.warn` / `error`    |
| `eslint-disable` without rule names and a reason                    | `// eslint-disable-next-line <rule> -- <reason>`    |
| A Pages block missing from `RenderBlocks.tsx` (checked by `tsc`)    | Register it                                         |

Don't get around a rule. Changing `eslint.config.mjs`, the hooks, or `eslint-suppressions.json`,
and adding an `eslint-disable`, all need the user's OK.

`eslint-suppressions.json` lists violations that existed before the rules did. It only shrinks:
new code gets no entry, and the pre-commit hook rejects a higher count. A suppression counts
per file and rule, so one new violation makes lint report all of that rule's violations in the
file. After fixing old ones, run `pnpm exec eslint . --prune-suppressions`.

Lint does **not** check these. They are on you and on review: CMS modelling beyond literal JSX
text (fallback strings, `select` presets), schema and data safety, regenerated types, fonts,
wrapping sections in `AsciiReveal`, no-JS and reduced-motion behaviour, and the "AI-made"
look.

## Rules

### Content comes from the CMS

- No hard-coded page content in components: text, letters, links, colours chosen by the
  editor. Add a field (block, hero, global or Pages tab) instead.
- New page sections are Payload **blocks**: add `config.ts` + `Component.tsx`, register in
  `src/collections/Pages/index.ts` and `src/blocks/RenderBlocks.tsx`, then
  `pnpm generate:types`.
- Offer choices as `select` presets (sizes, colours from the palette), not free numbers.

### Schema and data (shared database)

- Every collection/global/block/field change alters the shared Postgres schema through dev
  push. **Adding** is safe. **Removing or renaming** a block, field, slug or `name` drops
  tables/columns. The dev server then stops at an interactive
  `DATA LOSS WARNING … (y/N)` prompt inside the container and the site hangs.
- Never remove/rename schema, or drop tables, without the user's explicit OK for that change.
- Stop the dev server before checking out a branch with fewer fields or blocks, and start it
  again only on a branch that has them all. Otherwise push tries to drop what the branch lacks
  and waits at the same prompt, so every request hangs. Never answer `y` there.
- Production runs migrations, not push. Commit one with every schema change
  (`pnpm payload migrate:create <name>`); the Vercel production build applies it (`vercel.json`).
  Fix the generated imports and unused arguments to satisfy lint, and leave the SQL alone.
- Don't run `pnpm payload migrate` against the dev database: push built its tables.
- Keep block `slug`s stable; change `labels` instead when only the admin name should change.
- Never run the seed endpoint without asking: it deletes existing pages and posts.

### Uploads

- Media takes JPEG, PNG, WebP and AVIF only. `src/hooks/convertToWebp.ts` turns each upload into
  WebP at most 1920px wide.
- `next/image` resizes for visitors, so add an entry to `imageSizes` only when code asks for that
  size by name.

### Generated files

- `src/payload-types.ts` is generated. Run `pnpm generate:types`; never hand-edit or hand-merge
  it. On conflict, take either side and regenerate.
- `src/app/(payload)/admin/importMap.js` is generated (`pnpm generate:importmap`).

### Design system

- Palette: royal blue `--brand-blue`, lime `--brand-lime`, deep gray background, ink
  `--brand-ink`. Use the Tailwind tokens (`bg-brand-blue`, `text-brand-lime`, …), never raw hex
  in components.
- Type: display `font-display` (Alumni Sans, headings and logo), body `font-sans` (Sora), mono
  Geist Mono (ASCII effects only).
- Sections: wrap new full-width sections in `AsciiReveal`, which also draws the section's grid
  rule. Don't add another `overflow-hidden` on it (it would clip the x marks). The ASCII cover
  is at most one screen tall; a section with a sticky part passes `reveal={false}` and puts
  `AsciiCover` inside that part (see Skills).
- Grid: every place a horizontal line meets a vertical one has an x. Use `GridRule` for a line
  across the page, and `.grid-row` with two `.grid-x` spans for rows inside a container.
- Section blocks take `sectionSettings` (anchor, background, reveal, lime line), draw their own
  section, and are listed in `ownSection` in `RenderBlocks.tsx`.
- Heroes: High impact is the introduction (the logo's first letter, then a headline), Medium
  impact a heading over an image, Low impact heading and text.
- `--header-height` is the sticky header's height. Change it if the header changes.
- Motion: everything must stay complete and readable without JS and under
  `prefers-reduced-motion`. Prefer CSS scroll-driven animations (`animation-timeline`) over
  scroll listeners.
- Avoid generic "AI-made" patterns: monospace eyebrows like `// hello`, `01 · 02` numbering,
  dot-separated meta lines, rounded cards that lift on hover, "scroll to …" hints, `→` in
  labels, centred-everything layouts, fake terminal commands.
  One exception, approved by the owner: the intro letter's arrow pointing down (no text).

### Git

- Work on a feature branch, never `main`. Commit only when asked.
- Message style: `feat: …`, `fix: …`, `chore: …`, `update: …` with a short body.
- Never commit `.env`, `.env.example` containing real secrets, `tsconfig.tsbuildinfo`, or
  lockfile churn unrelated to a `package.json` change.

## Multi-agent workflows

Several agents can work in parallel if they keep to these rules.

1. **One owner for the schema at a time.** The database and dev server are shared. Only one
   agent at a time may change collections, globals, blocks or fields. Others work on
   presentation (components, CSS) or content-free logic. Announce schema changes in your
   hand-off.
2. **One dev server.** Only the `portfolio_payload` container runs `pnpm dev` (port 3000). Don't
   start a second `next dev` on the host or in a worktree against the same database: a
   worktree with different schema will push it and can trigger the data-loss prompt.
3. **Worktrees for parallel code.** Give each agent its own `git worktree` and branch. In a
   worktree, verify with `tsc --noEmit`, prettier and unit tests, not a second dev server.
   The main checkout's running server is for visual checks once work is merged back.
4. **Split by area.** Good parallel slices: one block per agent (`src/blocks/<Name>`), heroes,
   header/footer, styles/design tokens, tests, docs/content. Files more than one slice touch,
   and so a source of conflicts: `src/collections/Pages/index.ts`,
   `src/blocks/RenderBlocks.tsx`, `src/payload-types.ts`, `globals.css`. Leave edits to those to
   one agent, or the final merge.
5. **Merging back.** Rebase onto the integration branch, resolve conflicts, run
   `pnpm generate:types`, then `tsc --noEmit`. The integrating agent restarts nothing and drops
   nothing without the user.
6. **Hand-off note.** End every task with: what changed (paths), whether schema changed
   (added / removed), what was verified, what was not, and anything the user must do in the
   admin.
7. **Read-only tasks stay read-only.** Research, review and audit agents don't edit files, run
   migrations or touch the database.

### Agent roles

Role definitions live in `.claude/agents/` (Claude Code's subagent format: Markdown with YAML
frontmatter). Other tools can read them as plain instructions for the same roles.

| Role            | File                            | When                                                                                                                    | Access                     |
| --------------- | ------------------------------- | ----------------------------------------------------------------------------------------------------------------------- | -------------------------- |
| **scout**       | `.claude/agents/scout.md`       | Before a change: map files, schema impact (with what would be dropped), patterns to reuse, risks, how to split the work | Read-only                  |
| **reviewer**    | `.claude/agents/reviewer.md`    | After a change, before committing: review the diff against these rules                                                  | Read-only                  |
| **ui-verifier** | `.claude/agents/ui-verifier.md` | After a visual change: Playwright screenshots at 390, 720 and 1280 px, the scroll intro, reduced motion, console errors | Browser only, no app edits |

Typical loop: **scout → implement (one agent per slice, in worktrees) → reviewer →
ui-verifier → the user decides on commits.**
