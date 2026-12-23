import { describe, expect, it } from 'vitest'
import lock from '../package-lock.json'
import pkg from '../package.json'
import { APP_NAME, APP_VERSION } from '../src/lib/meta'

describe('scaffold meta', () => {
  it('exposes a non-empty app name', () => {
    expect(APP_NAME.length).toBeGreaterThan(0)
  })

  it('starts at the scaffold version', () => {
    expect(APP_VERSION).toMatch(/^\d+\.\d+\.\d+$/)
  })

  it('matches the name and version npm sees', () => {
    expect(APP_NAME).toBe(pkg.name)
    expect(APP_VERSION).toBe(pkg.version)
    expect(lock.version).toBe(pkg.version)
    expect(lock.packages[''].version).toBe(pkg.version)
  })
})
