import { brownNoise } from '../lib/noise'

const LOOP_SECONDS = 8
const FADE_SECONDS = 1

function createContext(): AudioContext {
  const { AudioContext: Standard, webkitAudioContext: Prefixed } = window as Window & {
    AudioContext?: typeof AudioContext
    webkitAudioContext?: typeof AudioContext
  }
  const Context = Standard ?? Prefixed
  if (!Context) throw new Error('Web Audio is not available in this browser')
  return new Context()
}

/** Call synchronously from a click, or the browser may refuse to play. Returns the stop function. */
export function startRain(): () => void {
  const context = createContext()
  const { sampleRate } = context

  const noise = brownNoise(LOOP_SECONDS * sampleRate, FADE_SECONDS * sampleRate, Math.random)
  const buffer = context.createBuffer(1, noise.length, sampleRate)
  buffer.getChannelData(0).set(noise)

  const source = context.createBufferSource()
  source.buffer = buffer
  source.loop = true

  const lowpass = context.createBiquadFilter()
  lowpass.type = 'lowpass'
  lowpass.frequency.value = 700

  const gain = context.createGain()
  gain.gain.value = 0.15

  source.connect(lowpass).connect(gain).connect(context.destination)
  source.start()
  // Rejects only when stopped before it has resumed, which needs no handling.
  context.resume().catch(() => {})

  return () => {
    source.stop()
    void context.close()
  }
}
