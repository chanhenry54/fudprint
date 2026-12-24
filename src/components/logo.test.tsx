import {readFileSync} from 'node:fs'
import {join} from 'node:path'

import {render, screen} from '@testing-library/react'
import {describe, expect, it} from 'vitest'

import {Logo, LOGO_FACE, LOGO_LETTERS} from './logo'

const read = (path: string): string => readFileSync(join(process.cwd(), path), 'utf8')

describe('Logo', () => {
  it('is announced as the app name', () => {
    render(<Logo />)
    expect(screen.getByRole('img', {name: 'fudprint'})).toBeDefined()
  })

  it('has the same shapes as the app icon and the standalone logo file', () => {
    expect(read('src/app/icon.svg')).toContain(LOGO_FACE)
    expect(read('brand/logo.svg')).toContain(LOGO_FACE)
    expect(read('brand/logo.svg')).toContain(LOGO_LETTERS)
  })
})
