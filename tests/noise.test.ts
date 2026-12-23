import { describe, expect, it } from 'vitest'
import { brownNoise } from '../src/lib/noise'

const LENGTH = 20_000
const FADE = 2_000
const SEEDS = Array.from({ length: 20 }, (_, i) => i + 1)

function seededRandom(seed: number): () => number {
  let a = seed
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296
  }
}

const seamStep = (samples: Float32Array) => Math.abs(samples[0] - samples[samples.length - 1])

function largestInnerStep(samples: Float32Array): number {
  let largest = 0
  for (let i = 1; i < samples.length; i++) largest = Math.max(largest, Math.abs(samples[i] - samples[i - 1]))
  return largest
}

describe('brownNoise', () => {
  it('returns exactly the requested number of samples', () => {
    expect(brownNoise(LENGTH, FADE, seededRandom(1))).toHaveLength(LENGTH)
  })

  it.each(SEEDS)('is audible and stays within [-1, 1] (seed %d)', (seed) => {
    const peak = brownNoise(LENGTH, FADE, seededRandom(seed)).reduce((max, s) => Math.max(max, Math.abs(s)), 0)
    expect(peak).toBeGreaterThan(0.5)
    expect(peak).toBeLessThanOrEqual(1)
  })

  it('stays finite when the random source is silent', () => {
    expect(brownNoise(100, 10, () => 0.5).every((s) => s === 0)).toBe(true)
  })

  const clicks = (samples: Float32Array) => seamStep(samples) > largestInnerStep(samples)

  it('loops without a click', () => {
    expect(SEEDS.filter((seed) => clicks(brownNoise(LENGTH, FADE, seededRandom(seed))))).toEqual([])
  })

  it('would click for some seeds without the crossfade', () => {
    expect(SEEDS.filter((seed) => clicks(brownNoise(LENGTH, 0, seededRandom(seed))))).not.toEqual([])
  })
})
