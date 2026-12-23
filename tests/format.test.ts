import { describe, expect, it } from 'vitest'
import { formatRemaining } from '../src/lib/format'

describe('formatRemaining', () => {
  it.each([
    [1_500_000, '25:00'],
    [1_499_999, '25:00'],
    [1_499_000, '24:59'],
    [300_000, '05:00'],
    [60_000, '01:00'],
    [59_001, '01:00'],
    [1, '00:01'],
    [0, '00:00'],
  ])('%d ms reads %s', (ms, text) => {
    expect(formatRemaining(ms)).toBe(text)
  })
})
