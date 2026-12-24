/**
 * Drizzle schema. drizzle-kit reads this file directly, so use relative imports (no "@/" alias)
 * and keep it free of server-only code.
 *
 * Column names are camelCase here and snake_case in Postgres (`casing: 'snake_case'`).
 *
 * Every table enables row level security with no policies (D-009). The app connects as the
 * table owner, which RLS doesn't restrict, while Supabase's public Data API roles see nothing.
 * `schema.test.ts` fails if a table forgets `.enableRLS()`.
 */
import {sql} from 'drizzle-orm'
import {timestamp, uuid} from 'drizzle-orm/pg-core'

/** Shared columns: a random UUID key and database-managed audit timestamps (UTC). */
export const id = () => uuid().primaryKey().defaultRandom()
export const timestamps = () => ({
  createdAt: timestamp({withTimezone: true}).notNull().defaultNow(),
  updatedAt: timestamp({withTimezone: true})
    .notNull()
    .defaultNow()
    .$onUpdate(() => sql`now()`),
})

// No tables yet. Add the first one here, for example:
//
//   export const things = pgTable('things', {id: id(), ...timestamps()}).enableRLS()
//
// then run `npm run db:generate` and commit the migration with it.
