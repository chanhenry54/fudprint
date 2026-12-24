# Deployment and migrations

How the app connects to its databases, how schema changes reach them, and how it's deployed. Conventions for writing code are in [CLAUDE.md](CLAUDE.md).

**Not set up yet:** the Supabase and Vercel projects don't exist. These are the steps to follow when they're created. Remove this note then.

## Environments and databases

Production and development use separate Supabase projects (D-010):

| Where              | `DATABASE_URL` points at |
| ------------------ | ------------------------ |
| `.env.local`       | dev project              |
| Vercel Development | dev project              |
| Vercel Preview     | dev project              |
| Vercel Production  | production project       |

Never point `.env.local` at production for day-to-day work.

## Connecting to Supabase

These steps use the dev project for `.env.local`. Use the same steps to get the production strings.

1. In the Supabase dashboard, open the project and click **Connect**.
2. Copy the **Transaction pooler** string (port 6543). Its user is `postgres.<project-ref>`. Put in your database password and add `?sslmode=require` to the end. That's `DATABASE_URL`.
3. Copy the **Session pooler** string (same host, port 5432), with the same password and `?sslmode=require`. That's `MIGRATION_DATABASE_URL`. Skip the "Direct connection" (`db.<project-ref>.supabase.co`): it's IPv6-only unless the project has the IPv4 add-on, so it fails from most home networks and from Vercel.
4. Put both in `.env.local`.
5. Once `drizzle/` has a migration, run `npm run db:migrate`. It connects through `MIGRATION_DATABASE_URL`.
6. Run `npm run dev` and open http://localhost:3000/api/health. A working connection returns `"database": { "status": "ok", ... }`. A failure returns HTTP 503 with an error code only, for example `28P01` (wrong password), `ENOTFOUND` (wrong host), `TIMEOUT` or `CONNECT_TIMEOUT` (network or IPv6 problem).

If the password contains characters such as `@`, `:`, `/` or `#`, percent-encode them in the URL, or reset the password to letters and digits.

### Why two connection strings

- **Runtime** uses the transaction pooler, which suits serverless functions. `getDb()` keeps one connection per function instance and turns off prepared statements and query pipelining, which that pooler doesn't support (D-008).
- **Migrations** use the session pooler, which keeps session semantics for drizzle-kit. `npm run db:migrate` falls back to `DATABASE_URL` when `MIGRATION_DATABASE_URL` is unset.

## Migrations

- Every schema change goes through `npm run db:generate` and a committed migration in `drizzle/`. Never use `drizzle-kit push` against Supabase, and never edit the hosted schema by hand.
- Review the generated SQL before committing. drizzle-kit can turn a rename into a drop-and-add. Each migration should be one logical change, committed together with its schema change.
- Never edit a migration that has already been applied to a hosted database. Add a new one instead.
- Vercel doesn't run migrations. When a change adds a migration:
  1. Run `npm run db:migrate` against the dev project (your `.env.local`).
  2. Before deploying that change to production, run it once more with `MIGRATION_DATABASE_URL` set to the production session pooler string (for example in your shell for that one command).
  3. After the deploy, check `/api/health` on the production deployment.

## Deploying to Vercel

- Set the Vercel project's Framework Preset to Next.js in the dashboard, so no `vercel.json` is needed. Don't override the output directory, because Vercel handles `.next` itself. The Node version comes from `engines` in `package.json`.
- Set `DATABASE_URL` per environment, as in the table above.
- A changed variable only reaches new deployments, so redeploy after changing one.
- If PR recordings are pushed to branches that hold only media files, set the project's Ignored Build Step (Settings, Git) to `test ! -f package.json`, so those branches don't show as failed deployments.
- Keep the deployment private (Vercel Deployment Protection, or app-level auth) until access control is decided. The repo is public, so the deployed app must not be.

## Health check

`GET /api/health` runs `select 1` and reports the database status: `ok`, `not_configured`, or `error` with a code only (HTTP 503). Use it to verify a connection locally and after every deploy.
