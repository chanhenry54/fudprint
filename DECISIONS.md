# Decisions Log

This file records the decisions that shape fudprint. Once the requirements are written (`fudprint_prd.md`), they stay as the original baseline, and this log records what clarifies, changes or goes beyond them. When the two conflict, the latest accepted decision here wins.

## Rules

- **Append-only.** Add new entries at the bottom with the next ID (`D-001`, `D-002`, ...).
- **Never rewrite history.** To reverse or revise a decision, add a new entry. Then change the old entry's status to `Superseded by D-NNN`, and change nothing else in it.
- **One decision per entry.** Keep each entry short and specific enough to implement and test.
- **Land it with the code.** Commit the entry in the same change that implements it.

## Template

```markdown
### D-NNN: <short title>

- **Date:** YYYY-MM-DD
- **Status:** Proposed | Accepted | Superseded by D-NNN
- **PRD reference:** §<section> (or "New")

**Context:** What question or gap prompted this.

**Decision:** What we decided.

**Consequences:** What this affects (models, migrations, UI, tests) and any trade-offs.
```

---

## Decisions

The first ten entries carry over choices already proven in [weekly-meal-plan](https://github.com/jxk58/Weekly-Meal-Plan); its own log has the longer history.

### D-001: Full-stack TypeScript with Next.js, on Supabase Postgres

- **Date:** 2026-12-23
- **Status:** Accepted
- **PRD reference:** New

**Context:** fudprint starts from an empty repo. The owner wants a Next.js web app that is also a PWA, uses Supabase, and follows weekly-meal-plan's practices.

**Decision:** Build the whole app in Next.js 16 (App Router, React 19, TypeScript, Cache Components). Server Components render pages, Server Actions handle form mutations, and the database is Supabase Postgres, accessed from the server through Drizzle ORM with Zod validation. UI code lives in `src/app` and `src/components`, and server-only code in `src/server`. The app is meant for Vercel.

**Consequences:** One language and one deploy. The browser never talks to Supabase directly. Supabase Auth, Storage and Realtime aren't set up; using one needs its own entry.

### D-002: TypeScript tooling: Node 22+, npm, ESLint, Prettier, Vitest

- **Date:** 2026-12-23
- **Status:** Accepted
- **PRD reference:** New

**Context:** The project needs one agreed set of tools and one command that runs them.

**Decision:** Use Node 22 or later (`engines` in `package.json`) with npm and a committed `package-lock.json`. Lint with ESLint (`eslint-config-next`), format with Prettier, and use `eslint-config-prettier` so they don't conflict. Run unit tests with Vitest in jsdom with Testing Library. Use drizzle-kit for migrations. `npm run check` runs lint, format check, typecheck and tests.

**Consequences:** Dependency versions start the same as weekly-meal-plan's. ESLint stays on version 9, as there, although npm marks it as no longer supported. drizzle-kit pulls in a deprecated esbuild loader with a moderate dev-server advisory. It affects only the CLI on a developer machine, so we accept it until drizzle-kit drops the loader.

### D-003: Continuous integration with GitHub Actions

- **Date:** 2026-12-23
- **Status:** Accepted
- **PRD reference:** New

**Context:** Local checks only run when someone remembers to run them, and `main` must stay deployable.

**Decision:** One workflow, `.github/workflows/ci.yml`, runs on every pull request and on pushes to `main`. A single job runs `npm ci`, lint, format check, typecheck, tests, `next build` and the Playwright tests, with a `postgres:17-alpine` service container. Newer pushes to the same branch cancel older runs. The workflow token gets only `contents: read`. Actions are pinned to commit SHAs with the version tag in a comment.

**Consequences:** CI must pass before a PR is merged. `npm ci` fails if the lockfile is out of sync, so lockfile changes must be committed. Pinned SHAs need occasional manual bumps.

### D-004: House code style: no semicolons, single quotes, no brace spacing, arrow functions, `React.FC`

- **Date:** 2026-12-23
- **Status:** Accepted
- **PRD reference:** New

**Context:** The owner's preferred style drifts if it is only a preference; enforced by tooling, it can't.

**Decision:** Prettier sets `semi: false`, `singleQuote: true`, `bracketSpacing: false` and a print width of 100. ESLint turns on `func-style: ['error', 'expression']`, `prefer-arrow-callback` and `no-restricted-syntax` rules that reject the `function` keyword where an arrow works and reject React components without a type annotation. Components are typed `const Name: React.FC<Props> = (...) => ...`.

**Consequences:** `npm run check` and CI fail on code that breaks the style; `npm run format` and `eslint --fix` repair most of it. Arrow `const`s aren't hoisted, so define a helper before it is called at module load time.

### D-005: Playwright end-to-end tests against a production build and a throwaway Postgres

- **Date:** 2026-12-23
- **Status:** Accepted
- **PRD reference:** New

**Context:** Vitest can't render async Server Components, and some errors only show up in a production build.

**Decision:** Specs live in `e2e/` and run with `npm run test:e2e` against `next start` on port 3100, in Chromium at a desktop size and a phone size (Pixel 7). `E2E_DATABASE_URL` is required and never falls back to `DATABASE_URL`, so a run can't write to Supabase. A global setup applies the committed migrations. Tests run one at a time because they share the database.

**Consequences:** CI takes longer. Specs find elements by role and accessible name, so accessible labels are part of what they test. New user-facing flows add specs here.

### D-006: Installable web app with a service worker that caches only an offline page

- **Date:** 2026-12-23
- **Status:** Accepted
- **PRD reference:** New

**Context:** fudprint should install to a phone's home screen. Caching pages or data would risk showing stale content, and nothing is decided yet about offline use.

**Decision:** Make the site an installable PWA with no extra dependencies. `src/app/manifest.ts` serves the manifest, with name and colors from `src/lib/app.ts`. A hand-written `public/sw.js`, registered in the root layout, precaches only `public/offline.html` and shows it when a full page load can't reach the network. It never caches pages, RSC payloads or data. `next.config.ts` serves `/sw.js` uncached so a fix reaches installed apps on their next load. The icon, a white "f" on green, is a placeholder: `src/app/icon.svg` is the source, and the PNGs and `favicon.ico` are rendered from it (the maskable and Apple icons without rounded corners).

**Consequences:** The app doesn't work offline. Real offline use would need a caching strategy and would supersede this entry. Changing `offline.html` needs a bump of `OFFLINE_CACHE` in `sw.js`. Installing needs HTTPS; `localhost` counts as secure. Installed apps have no browser back button, so every page must be reachable from links in the app. `e2e/pwa.spec.ts` checks all of this.

### D-007: Colors come from ramps and semantic tokens in one file

- **Date:** 2026-12-23
- **Status:** Accepted
- **PRD reference:** New

**Context:** Colors should be easy to retune in one place and readable in light and dark mode.

**Decision:** `src/app/globals.css` defines four ramps (`ink`, `pine`, `poppy`, `mustard`, each 50 to 950) and semantic tokens (`background`, `surface`, `foreground`, `muted`, `border`, `accent`, `danger`, `warning`) that point at ramp steps with `light-dark()`. Components use only the tokens, and Tailwind's default palette is turned off. The mode follows the device. The palette is weekly-meal-plan's, as a starting point until fudprint has its own look.

**Consequences:** Changing the look means editing one file, then the hex copies in `src/lib/app.ts`, `public/offline.html` and `src/app/icon.svg`. `src/app/theme.test.ts` fails if those drift, if text falls below WCAG AA contrast, or if a component uses a raw color.

### D-008: Supabase connection settings and a database health check

- **Date:** 2026-12-23
- **Status:** Accepted
- **PRD reference:** New

**Context:** Supabase's transaction pooler suits serverless but doesn't support prepared statements, and weekly-meal-plan's production pages hung when postgres.js pipelined concurrent queries through it. The direct host is IPv6-only without a paid add-on.

**Decision:** `DATABASE_URL` is the transaction pooler string (port 6543), and `MIGRATION_DATABASE_URL` is the session pooler string (port 5432), both with `?sslmode=require`. `getDb()` passes `max: 1`, `prepare: false`, `max_pipeline: 1`, `connect_timeout: 10` and `query_timeout: 15`. `GET /api/health` runs `select 1` and reports `ok`, `not_configured` or `error` (HTTP 503) with only an error code, because driver messages can contain connection details.

**Consequences:** Concurrent queries in one function instance run one after another, and a query over 15 seconds fails. `/api/health` is unauthenticated, so it must never expose more than a status, a latency and an error code.

### D-009: Row level security on, with no policies, for every table

- **Date:** 2026-12-23
- **Status:** Accepted
- **PRD reference:** New

**Context:** Supabase can expose tables in the `public` schema through its Data API, and the key that reaches that API is not treated as secret.

**Decision:** Every table is declared with `.enableRLS()` and gets no policies. The app connects as the `postgres` role, which owns the tables and isn't restricted by RLS. The Data API roles (`anon`, `authenticated`) get no rows.

**Consequences:** `src/server/db/schema.test.ts` fails if a table forgets it. If the app ever uses the Supabase client or Supabase Auth from the browser, it will need explicit policies.

### D-010: Separate databases for production and for development and previews

- **Date:** 2026-12-23
- **Status:** Accepted
- **PRD reference:** New

**Context:** A bad migration, a test or a preview build of an unfinished branch must not be able to change real data.

**Decision:** Production gets its own Supabase project, used only by Vercel's Production environment. Local development and Vercel's Preview and Development environments use a second, dev project. Every migration runs on dev first, and on production just before the change that needs it is deployed. CI uses its own throwaway Postgres (D-003).

**Consequences:** Neither project exists yet. Keep production strings out of `.env.local`. Supabase's free plan allows two active projects per person, which weekly-meal-plan's two may already use, so creating these may need a paid plan or another arrangement; record that choice as a new entry.

### D-011: The fudprint logo, its smiley "u" as the app icon, and colors to match

- **Date:** 2026-12-24
- **Status:** Accepted
- **PRD reference:** New

**Context:** D-006 shipped a placeholder icon, and D-007 borrowed weekly-meal-plan's palette until fudprint had its own look. The owner chose a rounded "fudprint" wordmark whose "u" is a smiley face with its tongue out, in `#a1434f`, with a background to complement it.

**Decision:** The wordmark is redrawn as vector shapes in `src/components/logo.tsx` and shown in the header, with a standalone copy in `brand/logo.svg`. The app icon is only the smiley "u", in the warm cream `#fef5ef` on `#a1434f`: the logo's colors swapped, so the icon stands out on light home screens and browser tabs. The `berry` ramp replaces `pine` as the accent, with the logo's color at 600, and `#fef5ef` becomes the light page background (`ink-100`). In dark mode the logo uses the accent's lighter step (`berry-300`) on the dark background. The header, the installed app's title bar and the splash screen use the page background, so the logo always sits on it.

**Consequences:** This replaces the placeholder icon in D-006 and the green accent in D-007; the rest of both still applies. The accent is now a muted red, close to `danger`, so destructive actions need a clear label or icon and can't rely on color alone.
