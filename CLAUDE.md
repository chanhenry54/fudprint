# CLAUDE.md

Guidance for Claude Code (and humans) working in this repository.

@AGENTS.md

## Project

fudprint: a personal tracker for the restaurants, cafes and other food and drink places the user has been to or wants to try. It's an installable Next.js web app (PWA) backed by Supabase. Its development practices and scaffolding come from [weekly-meal-plan](https://github.com/jxk58/Weekly-Meal-Plan), but the two are separate products: don't carry over that app's features or domain rules.

- **Requirements baseline:** not written yet. When it is, it goes in `fudprint_prd.md`, and this line links to it. Until then, don't guess at product behavior: ask. Once it exists, read the relevant section before building a feature, and don't edit it to record new decisions.
- **Decisions log:** [DECISIONS.md](DECISIONS.md) records every decision that shapes the project, and later those that clarify, change or go beyond the PRD. Add an entry in the same change that implements the decision. Entries are append-only: to reverse a decision, add a new entry that supersedes the old one and mark the old one `Superseded by D-NNN`. Don't rewrite or delete history.
- **Precedence:** where the two conflict, the latest accepted entry in DECISIONS.md wins over the PRD.
- **Status:** foundation only. The app shell, a placeholder home page, the database client and health check, PWA support, unit and Playwright tests, and CI are in place. There are no tables or features yet, and the Supabase and Vercel projects haven't been created. Update this file when the structure or commands change.

## Stack

| Layer      | Choice                                                                            |
| ---------- | --------------------------------------------------------------------------------- |
| Language   | TypeScript (strict)                                                               |
| Framework  | Next.js 16 App Router, React 19, Cache Components on                              |
| Styling    | Tailwind CSS v4, color ramps and semantic tokens in `src/app/globals.css` (D-007) |
| Mutations  | Server Actions (form-based; work without client JS)                               |
| Validation | Zod                                                                               |
| Database   | PostgreSQL on Supabase via Drizzle ORM + `postgres` (postgres.js)                 |
| Migrations | drizzle-kit (`drizzle/`)                                                          |
| Hosting    | Vercel (planned)                                                                  |
| Tooling    | Node 22+ / npm, ESLint (`eslint-config-next`), Prettier, Vitest + Testing Library |

Don't add new frameworks or major libraries (a component kit, a state manager, another ORM, a separate API server) without discussing it first and logging a decision.

**This is Next.js 16.** APIs and defaults differ from older versions, as AGENTS.md says. Before using a Next.js API, check the bundled docs in `node_modules/next/dist/docs/`, especially `01-app/01-getting-started/08-caching.md` for Cache Components.

## Layout

The frontend/backend split lives inside one Next.js app. `src/app` and `src/components` are the UI, and `src/server` is server-only code. It's one deploy.

```
src/
  app/                 # routes: page.tsx per section, layout.tsx (shared shell), api/health
    <section>/actions.ts  # Server Actions for that section (add as features land)
    <section>/*-form.tsx  # that section's client form components
  components/          # shared React components ("use client" only where needed)
  lib/                 # pure, isomorphic code: app identity, domain constants, Zod schemas
  server/              # server-only: every file starts with `import 'server-only'`
    env.ts             # Zod-validated env; the only place process.env is read
    db/schema.ts       # Drizzle tables/enums (relative imports only: drizzle-kit reads it)
    db/client.ts       # lazy getDb()
    services/          # business logic: plain async functions using getDb()
public/                # static files: sw.js (service worker), offline.html, icons/ (PWA icons)
brand/                 # the logo as a standalone SVG, for use outside the app
drizzle/               # generated SQL migrations (commit them)
e2e/                   # Playwright end-to-end tests
drizzle.config.ts
```

`db/schema.ts` is the one file in `src/server` without the `server-only` import, because drizzle-kit loads it outside Next.

Tests sit next to the code they cover, as `*.test.ts` or `*.test.tsx`.

### Layering rules

- **Pages and Server Actions stay thin.** A page reads data through a service and renders it. An action parses `FormData` with a Zod schema, calls a service, then calls `revalidatePath` or `redirect`. Neither contains queries or business rules.
- **Services own the logic**, in `src/server/services` (or `src/lib` if the logic is pure). Services never touch `FormData`, React or Next request APIs.
- **The schema is only persistence.**
- **Server Components by default.** Add `"use client"` only for interactivity. Keep client components small, and never import `src/server` from them.
- **Cache Components:** anything per-request goes inside `<Suspense>`. That covers `searchParams`, `cookies()`, the current time and DB reads that must be fresh. Call `await connection()` before using `new Date()` or `Date.now()`. Use `"use cache"` with `cacheLife` only where staleness is acceptable. After a mutation, revalidate the affected path.

## Data and app rules

- Use UUID primary keys (`id()`) and `...timestamps()` from `src/server/db/schema.ts` on every table. Timestamps are `timestamptz`, stored in UTC.
- Every table calls `.enableRLS()` and has no policies (D-009). `schema.test.ts` fails if one doesn't.
- Invalid input returns field errors that the form re-renders, through `useActionState`. Never save bad data silently.
- The service worker (`public/sw.js`, D-006) must never cache pages, RSC payloads or data. Every page must stay reachable from links in the app, since the installed app has no back button. Bump `OFFLINE_CACHE` when `public/offline.html` changes.
- Define each set of domain values once in `src/lib`, and reuse it in the database enum and the Zod schema.

## Commands

```bash
npm install
npm run dev            # http://localhost:3000
npm run check          # lint + format:check + typecheck + test (run before calling work done)
npm run lint
npm run format         # prettier --write
npm run typecheck      # next typegen && tsc --noEmit
npm test               # vitest run (npm run test:watch for watch mode)
npm run test:e2e       # Playwright: builds, starts the app on :3100 and runs e2e/ (needs E2E_DATABASE_URL)
npm run build          # production build; catches Cache Components errors that dev may only warn about
npm run db:generate    # drizzle-kit generate: SQL migration from schema changes
npm run db:migrate     # apply migrations (uses MIGRATION_DATABASE_URL || DATABASE_URL)
```

CI (`.github/workflows/ci.yml`, D-003) runs `npm ci`, lint, format check, typecheck, tests, `npm run build` and the Playwright tests on every pull request and every push to `main`. CI must pass before a PR is merged. If you change these scripts, update the workflow in the same change.

Before you call a change done, `npm run check` and `npm run build` must both pass. For UI changes, also look at the page in a browser at desktop and phone widths.

## Database, migrations and deployment

[DEPLOYMENT.md](DEPLOYMENT.md) covers the dev and production Supabase projects, connection strings, running migrations and deploying to Vercel. Read it before you change the schema, add a migration, add an env var or touch hosting settings. The rules that matter most while coding:

- Every schema change goes through `npm run db:generate` and a committed migration in `drizzle/`. Never use `drizzle-kit push`, and never edit a migration that has already been applied.
- Vercel doesn't run migrations. A change that adds one must say so, because it has to be applied to the dev and production databases before it deploys.
- Verify a database connection with `GET /api/health`.

## Configuration and secrets

- All env vars are read through `getEnv()` in `src/server/env.ts`, which validates them with Zod. Don't read `process.env` anywhere else. `drizzle.config.ts`, `playwright.config.ts`, the `e2e/` helpers and tests are the exceptions, because they run outside Next.
- Never expose a secret to the browser. Don't create `NEXT_PUBLIC_*` variables for anything sensitive.
- Local values go in `.env.local`, which is gitignored. Keep `.env.example` up to date with every variable name and placeholder values.
- **The repo is public.** Never commit credentials, connection strings or Supabase keys, and never print them in logs or error pages.

## Testing

- Vitest with jsdom and Testing Library, for pure logic (`src/lib`), services and synchronous components.
- Vitest can't render `async` Server Components. Keep the logic out of them, test that logic directly, and leave whole-page flows to end-to-end tests.
- End-to-end tests are Playwright specs in `e2e/` (D-005). They run against a production build on port 3100 at desktop and phone sizes, with `E2E_DATABASE_URL` pointing at a throwaway Postgres that they migrate. Find elements by role and label, the way a person would. Every user-facing CRUD flow gets an e2e test, and a spec that writes data clears the tables it uses before each test.
- DB-backed service tests run against a real Postgres (local or CI service container), not mocks or SQLite. They read `TEST_DATABASE_URL` and use `it.skipIf(!testDatabaseUrl)`; CI provides a Postgres service and sets it. Test files run one at a time (`fileParallelism: false`) because they share that database. Import services in tests with `vi.mock('server-only', () => ({}))` and `// @vitest-environment node`.
- Once there is a PRD, each acceptance criterion you implement should have at least one test that covers it.
- Bug fixes start with a failing test.

## Code style

- TypeScript strict. No `any`; use `unknown` and narrow it. Infer types from Zod and Drizzle (`z.infer`, `$inferSelect`) instead of declaring them twice.
- Prettier handles formatting and ESLint handles correctness. Don't hand-format.
- House style (D-004), enforced by Prettier and ESLint:
  - No semicolons (Prettier `semi: false`).
  - Single quotes for strings and imports: `import {z} from 'zod'` (Prettier `singleQuote: true`). JSX attributes keep double quotes.
  - No spaces inside braces: `const {id} = await params` (Prettier `bracketSpacing: false`).
  - Arrow functions, never the `function` keyword (ESLint `func-style`, `prefer-arrow-callback` and a `no-restricted-syntax` rule). Object and class methods are fine, and so are generators (`const gen = function* () {}`) and functions that declare a `this` parameter, since arrows have neither form.
  - React components are typed with `React.FC<Props>`: `export const Card: React.FC<CardProps> = ({title, children}) => {...}`. Declare a named props type (`type CardProps = {...}`), use `React.FC<PageProps<'/route'>>` or `React.FC<LayoutProps<'/'>>` for pages and layouts, and plain `React.FC` for components without props. Async Server Components use it too. No import is needed for `React`. ESLint rejects an untyped PascalCase arrow function in a `.tsx` file.
  - Next.js files that need a default export (pages, layouts) declare the component as a `const` and end with `export default Name`. Route handlers use `export const GET = async () => {...}`.
- Use the `@/` import alias inside `src/`, except in `src/server/db/schema.ts`.
- Prefer small, explicit functions over clever abstractions. Don't build for scale the app doesn't need, but keep the layering clean.
- Colors come only from the semantic tokens (`bg-surface`, `text-muted`, `border-danger`, ...), which point at the ramps in `src/app/globals.css` with `light-dark()` (D-007). Don't use Tailwind's `dark:` variant. Tailwind's default palette is turned off, and `src/app/theme.test.ts` rejects raw colors and checks the hex copies in `src/lib/app.ts`, `public/offline.html`, `src/app/icon.svg` and `brand/logo.svg`.
- The logo is `<Logo />` in `src/components/logo.tsx`, and the app icon is its smiley "u" (D-011). `logo.test.tsx` fails if the shapes in `brand/logo.svg` or `src/app/icon.svg` differ from it. The icon PNGs and `favicon.ico` are rendered from `icon.svg`, so render them again when it changes.
- UI must work at phone width. Use semantic HTML and give forms real `<label>`s.

## Git workflow

- `main` is always deployable. Work on short-lived feature branches (`feat/short-name`, `fix/short-name`) and merge through a PR.
- Commits are small and focused, with an imperative subject line (`Add the first table`).
- A schema change and its migration go in the same commit.
- A change that implements a new decision includes its DECISIONS.md entry.
- Every PR that changes something a person can see shows that it works in its description, under a `## UI testing` heading: one line on what was recorded, then the media at desktop (1280 × 800) and phone (Pixel 7) size, taken from a production build. Use recordings for flows and screenshots for static changes.
- PR media goes on the shared orphan branch `docs/pr-media`, in one folder per PR, and that branch is never merged. Embed GIFs and PNGs with their `https://raw.githubusercontent.com/chanhenry54/fudprint/docs/pr-media/<folder>/<file>` URL, and link the full-quality MP4s. The repo is public, so record only made-up data. A PR with nothing to see says so instead.
- Don't commit `.env.local`, `node_modules/`, `.next/` or editor files. Keep `.gitignore` current.
