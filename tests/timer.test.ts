import { describe, expect, it } from 'vitest'
import { initialTimer, reduceTimer, type TimerEvent, type TimerState } from '../src/lib/timer'

const run = (events: TimerEvent[], from: TimerState = initialTimer()) => events.reduce(reduceTimer, from)

const idleBreak: TimerState = { phase: 'break', status: 'idle', remainingMs: 300_000, completedFocus: 1 }

describe('timer: focus session', () => {
  it('starts from a full idle focus', () => {
    expect(reduceTimer(initialTimer(), { type: 'start' })).toEqual({
      phase: 'focus',
      status: 'running',
      remainingMs: 1_500_000,
      completedFocus: 0,
    })
  })

  it('counts down while running', () => {
    expect(run([{ type: 'start' }, { type: 'tick', deltaMs: 60_000 }]).remainingMs).toBe(1_440_000)
  })

  it('is still running with 1 ms left', () => {
    expect(run([{ type: 'start' }, { type: 'tick', deltaMs: 1_499_999 }])).toEqual({
      phase: 'focus',
      status: 'running',
      remainingMs: 1,
      completedFocus: 0,
    })
  })

  it('hands over to an idle break at zero', () => {
    expect(run([{ type: 'start' }, { type: 'tick', deltaMs: 1_500_000 }])).toEqual(idleBreak)
  })

  it('does not skip the break when a tick overshoots both phases', () => {
    expect(run([{ type: 'start' }, { type: 'tick', deltaMs: 3_600_000 }])).toEqual(idleBreak)
  })
})

describe('timer: pause and resume', () => {
  it('ignores ticks while paused', () => {
    const state = run([{ type: 'start' }, { type: 'pause' }, { type: 'tick', deltaMs: 60_000 }])
    expect(state).toMatchObject({ status: 'paused', remainingMs: 1_500_000 })
  })

  it('continues from where it paused', () => {
    const state = run([
      { type: 'start' },
      { type: 'tick', deltaMs: 60_000 },
      { type: 'pause' },
      { type: 'resume' },
      { type: 'tick', deltaMs: 60_000 },
    ])
    expect(state).toMatchObject({ status: 'running', remainingMs: 1_380_000 })
  })
})

describe('timer: break', () => {
  it('returns to an idle focus and keeps the count', () => {
    expect(run([{ type: 'start' }, { type: 'tick', deltaMs: 300_000 }], idleBreak)).toEqual({
      phase: 'focus',
      status: 'idle',
      remainingMs: 1_500_000,
      completedFocus: 1,
    })
  })

  it('does not start a second focus when a tick overshoots', () => {
    const state = run([{ type: 'start' }, { type: 'tick', deltaMs: 3_600_000 }], idleBreak)
    expect(state).toEqual({ phase: 'focus', status: 'idle', remainingMs: 1_500_000, completedFocus: 1 })
  })

  it('reset mid-break goes to a full idle focus and keeps the count', () => {
    const state = run([{ type: 'start' }, { type: 'tick', deltaMs: 60_000 }, { type: 'reset' }], idleBreak)
    expect(state).toEqual({ phase: 'focus', status: 'idle', remainingMs: 1_500_000, completedFocus: 1 })
  })
})

describe('timer: illegal transitions return the same state', () => {
  const idle = initialTimer()
  const running = run([{ type: 'start' }])
  const paused = run([{ type: 'start' }, { type: 'pause' }])

  const cases: [string, TimerState, TimerEvent][] = [
    ['pause while idle', idle, { type: 'pause' }],
    ['resume while idle', idle, { type: 'resume' }],
    ['tick while idle', idle, { type: 'tick', deltaMs: 60_000 }],
    ['start while running', running, { type: 'start' }],
    ['resume while running', running, { type: 'resume' }],
    ['tick that would add time', running, { type: 'tick', deltaMs: -60_000 }],
    ['start while paused', paused, { type: 'start' }],
    ['pause while paused', paused, { type: 'pause' }],
    ['tick while paused', paused, { type: 'tick', deltaMs: 60_000 }],
  ]

  it.each(cases)('%s', (_name, state, event) => {
    expect(reduceTimer(state, event)).toBe(state)
  })
})
