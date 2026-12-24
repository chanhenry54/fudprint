// @vitest-environment node
import {is} from 'drizzle-orm'
import {getTableConfig, PgTable, pgTable} from 'drizzle-orm/pg-core'
import {describe, expect, it} from 'vitest'

import * as schema from './schema'

/** Names of the exported tables that don't enable row level security. */
const tablesWithoutRls = (exports: Record<string, unknown>): string[] =>
  Object.values(exports)
    .filter((value): value is PgTable => is(value, PgTable))
    .map((table) => getTableConfig(table))
    .filter(({enableRLS}) => !enableRLS)
    .map(({name}) => name)

describe('database schema', () => {
  it('enables row level security on every table (D-009)', () => {
    expect(tablesWithoutRls(schema)).toEqual([])
  })

  it('would catch a table that forgets it', () => {
    const open = pgTable('open', {id: schema.id()})
    const closed = pgTable('closed', {id: schema.id()}).enableRLS()
    expect(tablesWithoutRls({open, closed})).toEqual(['open'])
  })
})
