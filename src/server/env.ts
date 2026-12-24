import 'server-only'

import {z} from 'zod'

/** The only place environment variables are read. Validated once, on first use. */
const envSchema = z.object({
  // Supabase transaction pooler URL (port 6543). Optional, so builds and pages that don't
  // touch the database work without it.
  DATABASE_URL: z.url().optional(),
})

export type Env = z.infer<typeof envSchema>

let cached: Env | undefined

export const getEnv = (): Env => {
  cached ??= envSchema.parse(process.env)
  return cached
}
