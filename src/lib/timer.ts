export type Phase = 'focus' | 'break'
export type Status = 'idle' | 'running' | 'paused'

export interface TimerState {
  phase: Phase
  status: Status
  remainingMs: number
  completedFocus: number
}

export type TimerEvent =
  | { type: 'start' }
  | { type: 'pause' }
  | { type: 'resume' }
  | { type: 'reset' }
  | { type: 'tick'; deltaMs: number }

export const FOCUS_MS = 1_500_000
export const BREAK_MS = 300_000

export function initialTimer(): TimerState {
  return { phase: 'focus', status: 'idle', remainingMs: FOCUS_MS, completedFocus: 0 }
}

export function reduceTimer(state: TimerState, event: TimerEvent): TimerState {
  switch (event.type) {
    case 'start':
      return state.status === 'idle' ? { ...state, status: 'running' } : state
    case 'pause':
      return state.status === 'running' ? { ...state, status: 'paused' } : state
    case 'resume':
      return state.status === 'paused' ? { ...state, status: 'running' } : state
    case 'reset':
      return { ...initialTimer(), completedFocus: state.completedFocus }
    case 'tick':
      return state.status === 'running' && event.deltaMs > 0 ? elapse(state, event.deltaMs) : state
  }
}

function elapse(state: TimerState, deltaMs: number): TimerState {
  if (deltaMs < state.remainingMs) return { ...state, remainingMs: state.remainingMs - deltaMs }
  // Time past zero is dropped so a late tick never eats into the next phase.
  return state.phase === 'focus'
    ? { phase: 'break', status: 'idle', remainingMs: BREAK_MS, completedFocus: state.completedFocus + 1 }
    : { ...initialTimer(), completedFocus: state.completedFocus }
}
