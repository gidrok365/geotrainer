import type { Lang } from './store'
import type { BollardSpec, HydrantSpec } from './objects'
import type { PlateSpec } from './facts'

export type T = { ru: string; en: string }
export const tr = (t: T, lang: Lang) => t[lang]

export type Visual =
  | { type: 'sign'; kind: 'shop' | 'street' | 'road'; lines: string[]; lang?: string; theme: number }
  | { type: 'name'; text: string; theme: number }
  | { type: 'sunTop'; shadowAngle: number; label: T }
  | { type: 'sunView'; heading: number; sunRel: number; time: T; showShadow: boolean }
  | { type: 'photo'; src: string; credit: string; link: string }
  | { type: 'bollard'; spec: BollardSpec }
  | { type: 'hydrant'; spec: HydrantSpec }
  | { type: 'plate'; spec: PlateSpec }

export interface Question {
  key: string
  prompt: T
  visual: Visual
  options: string[]                 // option ids
  labels?: Record<string, T>        // custom labels (otherwise ids are country codes)
  answer: string
  explain: T
}

export interface LevelDef { title: T; desc: T }

export interface CheatItem { code?: string; label?: T; text: T }

export interface Mode {
  id: string
  icon: string
  title: T
  desc: T
  levels: LevelDef[]
  generate(level: number, n: number): Promise<Question[]>
  fromKeys(keys: string[]): Promise<Question[]>
  cheatsheet(level: number): CheatItem[]
}

export function shuffle<X>(a: X[]): X[] {
  const r = a.slice()
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]]
  }
  return r
}

export const pick = <X,>(a: X[]): X => a[Math.floor(Math.random() * a.length)]

/** Build 4 options: answer + 3 distractors from pool (excluding answer). */
export function optionsFor(answer: string, pool: string[], n = 4): string[] {
  const others = shuffle(pool.filter(c => c !== answer)).slice(0, n - 1)
  return shuffle([answer, ...others])
}

/** Pick n items cycling through shuffled list, avoiding immediate repeats of the same group. */
export function spread<X>(items: X[], n: number, group: (x: X) => string): X[] {
  const out: X[] = []
  let pool: X[] = []
  let last = ''
  while (out.length < n && items.length) {
    if (!pool.length) pool = shuffle(items)
    let idx = pool.findIndex(x => group(x) !== last)
    if (idx < 0) idx = 0
    const [x] = pool.splice(idx, 1)
    out.push(x); last = group(x)
  }
  return out
}
