import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const SRC = fileURLToPath(new URL('../src', import.meta.url))
const srcFiles = readdirSync(SRC, { recursive: true, encoding: 'utf8' })

const isAudioFile = (path: string) => /\.(mp3|wav|ogg|m4a)$/i.test(path)

const FORBIDDEN_AUDIO = [
  /\bnew\s+(\w+\.)*Audio\s*\(/,
  /<(audio|video)\b/i,
  /HTMLAudioElement/,
  /createElement\(\s*['"`](audio|video)['"`]/i,
  /OfflineAudioContext/,
  /MediaElement|MediaStream/,
  /decodeAudioData/,
]
const usesForbiddenAudio = (source: string) => FORBIDDEN_AUDIO.some((pattern) => pattern.test(source))

describe('guardrail: sound is synthesised, never shipped', () => {
  it('src contains no audio files', () => {
    expect(srcFiles.filter(isAudioFile)).toEqual([])
  })

  it.each(['rain.mp3', 'audio/rain.WAV', 'rain.ogg', 'rain.M4A'])('would catch %s', (path) => {
    expect(isAudioFile(path)).toBe(true)
  })

  it.each(['audio/rain.ts', 'lib/wav.ts'])('accepts %s', (path) => {
    expect(isAudioFile(path)).toBe(false)
  })
})

describe('guardrail: AudioContext is the only audio API', () => {
  it('src uses no other audio API', () => {
    const files = srcFiles.filter((f) => /\.(ts|tsx|css|html)$/.test(f))
    expect(files.length).toBeGreaterThan(0)
    expect(files.filter((f) => usesForbiddenAudio(readFileSync(join(SRC, f), 'utf8')))).toEqual([])
  })

  it.each([
    'new Audio("rain")',
    'new window.Audio(url)',
    '<audio src={url} />',
    '<video src={url} />',
    'let el: HTMLAudioElement',
    "document.createElement('audio')",
    'document.createElement("video")',
    'new OfflineAudioContext(1, 1, 44100)',
    'context.createMediaElementSource(el)',
    'context.createMediaStreamSource(stream)',
    'context.decodeAudioData(bytes)',
  ])('would catch %s', (source) => {
    expect(usesForbiddenAudio(source)).toBe(true)
  })

  it.each(['new AudioContext()', 'window.webkitAudioContext', 'new webkitAudioContext()', 'context.createBufferSource()'])(
    'accepts %s',
    (source) => {
      expect(usesForbiddenAudio(source)).toBe(false)
    },
  )
})
