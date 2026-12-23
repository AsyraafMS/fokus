# fokus

Pomodoro focus timer with rain noise synthesised in Web Audio.

Status: **0.1.0**. A 25 minute focus and 5 minute break timer with optional rain noise.
There is no session log yet, so the completed count resets when you reload the page.

## Run it

Requires Node 22 and npm.

```bash
npm ci
npm run dev        # http://localhost:5173
npm run build      # production build into dist/
npm run preview    # serve dist/ on http://localhost:4173
```

Verification (one command, same as CI):

```bash
npm run verify     # typecheck, lint, build, test
```

## Changelog

- 0.1.0: focus and break timer with pause, resume and reset, a row of dots for
  completed focus sessions, and rain noise generated in the browser.
- 0.0.1: repository scaffold (Vite, React 19, TypeScript, Vitest, ESLint, `verify`
  gate, offline and palette guardrail tests).
