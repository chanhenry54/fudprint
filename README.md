# fudprint

A personal tracker for the restaurants, cafes and other food and drink places you've been to or want to try. It's an installable web app (PWA) built with Next.js (TypeScript, React), Drizzle ORM and PostgreSQL (Supabase). The product requirements are in [fudprint_prd.md](fudprint_prd.md); so far only the project's foundation is built.

- Decisions: [DECISIONS.md](DECISIONS.md)
- Conventions: [CLAUDE.md](CLAUDE.md)
- Databases, migrations and deployment: [DEPLOYMENT.md](DEPLOYMENT.md)

## Quickstart

Requires Node 22+.

```bash
npm install
cp .env.example .env.local    # then fill in DATABASE_URL
npm run dev
```

Open http://localhost:3000. The home page works without a database.

## Checks

```bash
npm run check    # lint, format check, typecheck, tests
npm run build
```

DB-backed tests run when `TEST_DATABASE_URL` points at a throwaway Postgres (CI provides one) and are skipped otherwise.

End-to-end tests build the app, start it on port 3100 and drive it in Chromium at desktop and phone sizes. They need their own throwaway Postgres, which they migrate, so never point `E2E_DATABASE_URL` at Supabase:

```bash
npx playwright install chromium    # once
E2E_DATABASE_URL=postgresql://postgres:postgres@localhost:5432/fudprint_e2e npm run test:e2e
```
