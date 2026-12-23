const LEAK = 0.02

/** Brown noise that loops seamlessly, scaled so its peak is 1. */
export function brownNoise(length: number, fadeLength: number, random: () => number): Float32Array {
  const raw = new Float32Array(length + fadeLength)
  let level = 0
  for (let i = 0; i < raw.length; i++) {
    level = (level + LEAK * (random() * 2 - 1)) / (1 + LEAK)
    raw[i] = level
  }

  // The samples after the end fade out over the head, so sample 0 is the one
  // that naturally follows the last sample.
  const loop = raw.slice(0, length)
  for (let i = 0; i < fadeLength; i++) {
    const angle = (i / fadeLength) * (Math.PI / 2)
    loop[i] = raw[i] * Math.sin(angle) + raw[length + i] * Math.cos(angle)
  }

  const peak = loop.reduce((max, sample) => Math.max(max, Math.abs(sample)), 0)
  return peak === 0 ? loop : loop.map((sample) => sample / peak)
}
