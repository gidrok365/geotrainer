// Persistent state in localStorage (wrapped: storage may be unavailable)
export type Lang = 'ru' | 'en'

export interface LevelResult { best: number; stars: number }
export interface State {
  lang: Lang
  premium: boolean
  unlockAll: boolean                   // test switch: every level open, no progression
  results: Record<string, LevelResult> // key: `${mode}:${level}`
  mistakes: Record<string, string[]>   // mode -> question keys
  answered: number
  correct: number
}

const KEY = 'geotrainer:v1'

function defaults(): State {
  const nav = typeof navigator !== 'undefined' ? navigator.language || '' : ''
  return {
    lang: /^(ru|uk|be|kk)/i.test(nav) ? 'ru' : 'en',
    premium: false, unlockAll: false, results: {}, mistakes: {}, answered: 0, correct: 0,
  }
}

function load(): State {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return { ...defaults(), ...JSON.parse(raw) }
  } catch { /* ignore */ }
  return defaults()
}

let state: State = load()
const listeners = new Set<() => void>()

export function getState(): State { return state }

export function setState(patch: Partial<State> | ((s: State) => Partial<State>)) {
  const p = typeof patch === 'function' ? patch(state) : patch
  state = { ...state, ...p }
  try { localStorage.setItem(KEY, JSON.stringify(state)) } catch { /* ignore */ }
  listeners.forEach(l => l())
}

export function subscribe(fn: () => void) { listeners.add(fn); return () => { listeners.delete(fn) } }

export const PASS_SCORE = 7
export const QUESTIONS_PER_LEVEL = 10
export const FREE_LEVELS = 3

export function starsFor(score: number): number {
  return score >= 10 ? 3 : score >= 9 ? 2 : score >= PASS_SCORE ? 1 : 0
}

export function recordResult(mode: string, level: number, score: number) {
  const k = `${mode}:${level}`
  setState(s => {
    const prev = s.results[k]
    const best = Math.max(prev?.best ?? 0, score)
    return { results: { ...s.results, [k]: { best, stars: starsFor(best) } } }
  })
}

export function recordAnswer(mode: string, key: string, ok: boolean) {
  setState(s => {
    const list = new Set(s.mistakes[mode] ?? [])
    if (ok) list.delete(key); else list.add(key)
    const arr = [...list].slice(-60)
    return {
      answered: s.answered + 1, correct: s.correct + (ok ? 1 : 0),
      mistakes: { ...s.mistakes, [mode]: arr },
    }
  })
}

export function isUnlocked(mode: string, level: number): { open: boolean; reason?: 'premium' | 'prev' } {
  if (state.unlockAll) return { open: true }
  if (level >= FREE_LEVELS && !state.premium) return { open: false, reason: 'premium' }
  if (level === 0) return { open: true }
  const prev = state.results[`${mode}:${level - 1}`]
  if (!prev || prev.best < PASS_SCORE) return { open: false, reason: 'prev' }
  return { open: true }
}

/** Test build: premium is planned as paid, but for now everything can be opened for free. */
export function unlockEverything(on: boolean) {
  setState({ premium: on, unlockAll: on })
}
