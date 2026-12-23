import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { App } from '../src/App'
import type { TimerState } from '../src/lib/timer'

const fresh: TimerState = { phase: 'focus', status: 'idle', remainingMs: 1_500_000, completedFocus: 0 }
const opening = vi.hoisted(() => ({ state: {} as TimerState }))

vi.mock('../src/lib/timer', async (original) => ({
  ...(await original<typeof import('../src/lib/timer')>()),
  initialTimer: () => opening.state,
}))

function screen(state: Partial<TimerState> = {}): string {
  opening.state = { ...fresh, ...state }
  return renderToStaticMarkup(createElement(App))
}

const buttons = (html: string) => [...html.matchAll(/<button[^>]*>([^<]*)<\/button>/g)].map((m) => m[1])
const filledDots = (html: string) => html.match(/dot dot-done/g)?.length ?? 0

describe('screen', () => {
  it('opens on a full idle focus with rain off', () => {
    const html = screen()
    expect(buttons(html)).toEqual(['Rain: off', 'Reset', 'Start'])
    expect(html).toContain('Focus')
    expect(html).toContain('25:00')
    expect(html).toContain('aria-label="0 focus sessions completed"')
    expect(filledDots(html)).toBe(0)
  })

  it.each<[string, Partial<TimerState>]>([
    ['Start', { phase: 'focus', status: 'idle' }],
    ['Start break', { phase: 'break', status: 'idle' }],
    ['Pause', { phase: 'focus', status: 'running' }],
    ['Pause', { phase: 'break', status: 'running' }],
    ['Resume', { phase: 'focus', status: 'paused' }],
    ['Resume', { phase: 'break', status: 'paused' }],
  ])('offers "%s" for %o', (label, state) => {
    expect(buttons(screen(state)).at(-1)).toBe(label)
  })

  it('names one session in the singular', () => {
    const html = screen({ completedFocus: 1 })
    expect(html).toContain('aria-label="1 focus session completed"')
    expect(filledDots(html)).toBe(1)
  })

  it('keeps four dots filled past the fourth session', () => {
    const html = screen({ completedFocus: 5 })
    expect(html).toContain('aria-label="5 focus sessions completed"')
    expect(filledDots(html)).toBe(4)
  })
})
