import { useEffect, useReducer, useRef, useState } from 'react'
import { startRain } from './audio/rain'
import { formatRemaining } from './lib/format'
import { initialTimer, reduceTimer, type TimerEvent, type TimerState } from './lib/timer'

const TICK_MS = 200
const DOTS = [1, 2, 3, 4]

function primaryAction({ status, phase }: TimerState): { label: string; event: TimerEvent } {
  switch (status) {
    case 'idle':
      return { label: phase === 'focus' ? 'Start' : 'Start break', event: { type: 'start' } }
    case 'running':
      return { label: 'Pause', event: { type: 'pause' } }
    case 'paused':
      return { label: 'Resume', event: { type: 'resume' } }
  }
}

export function App() {
  const [timer, dispatch] = useReducer(reduceTimer, undefined, initialTimer)
  const [rainOn, setRainOn] = useState(false)
  const stopRain = useRef<(() => void) | null>(null)

  useEffect(() => {
    if (timer.status !== 'running') return
    let last = performance.now()
    const interval = setInterval(() => {
      const now = performance.now()
      dispatch({ type: 'tick', deltaMs: now - last })
      last = now
    }, TICK_MS)
    return () => clearInterval(interval)
  }, [timer.status])

  useEffect(
    () => () => {
      stopRain.current?.()
      stopRain.current = null
    },
    [],
  )

  function toggleRain() {
    if (stopRain.current) {
      stopRain.current()
      stopRain.current = null
      setRainOn(false)
    } else {
      stopRain.current = startRain()
      setRainOn(true)
    }
  }

  const { completedFocus } = timer
  const primary = primaryAction(timer)

  return (
    <main className="screen">
      <div className="controls">
        <button type="button" className={rainOn ? 'text-button text-button-on' : 'text-button'} onClick={toggleRain}>
          {rainOn ? 'Rain: on' : 'Rain: off'}
        </button>
        <button type="button" className="text-button" onClick={() => dispatch({ type: 'reset' })}>
          Reset
        </button>
      </div>

      <div className="timer">
        <h1 className="phase">{timer.phase === 'focus' ? 'Focus' : 'Break'}</h1>
        <div className="countdown" role="timer">
          {formatRemaining(timer.remainingMs)}
        </div>
        <div
          className="dots"
          role="img"
          aria-label={`${completedFocus} focus ${completedFocus === 1 ? 'session' : 'sessions'} completed`}
        >
          {DOTS.map((n) => (
            <span key={n} className={n <= completedFocus ? 'dot dot-done' : 'dot'} />
          ))}
        </div>
      </div>

      <button type="button" className="primary" onClick={() => dispatch(primary.event)}>
        {primary.label}
      </button>
    </main>
  )
}
