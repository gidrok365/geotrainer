import type { Mode, Question } from '../types'
import { optionsFor, spread } from '../types'
import { SCRIPT_COUNTRIES, SCRIPT_LEVELS } from './scriptsData'

const byCode = new Map(SCRIPT_COUNTRIES.map(c => [c.c, c]))

function build(code: string, idx: number, pool: string[]): Question | null {
  const sc = byCode.get(code)
  if (!sc || !sc.samples[idx]) return null
  let raw = sc.samples[idx]
  let kind: 'shop' | 'street' | 'road' = 'shop'
  if (raw.startsWith('s:')) { kind = 'street'; raw = raw.slice(2) }
  else if (raw.startsWith('r:')) { kind = 'road'; raw = raw.slice(2) }
  return {
    key: `${code}#${idx}`,
    prompt: { ru: 'Какая это страна?', en: 'Which country is this?' },
    visual: { type: 'sign', kind, lines: raw.split('|'), lang: sc.lang, theme: (idx * 7 + code.charCodeAt(0)) % 6 },
    options: optionsFor(code, pool),
    answer: code,
    explain: sc.clue,
  }
}

export const scriptsMode: Mode = {
  id: 'scripts',
  icon: '文',
  title: { ru: 'Письменность', en: 'Scripts' },
  desc: { ru: 'Вывески и знаки: угадай страну по надписи', en: 'Signs & shopfronts: guess the country from the text' },
  levels: SCRIPT_LEVELS.map(l => ({ title: l.title, desc: l.desc })),
  async generate(level, n) {
    const lv = SCRIPT_LEVELS[level]
    const items: [string, number][] = []
    for (const c of lv.countries) byCode.get(c)!.samples.forEach((_, i) => items.push([c, i]))
    return spread(items, n, x => x[0]).map(([c, i]) => build(c, i, lv.countries)!).filter(Boolean)
  },
  async fromKeys(keys) {
    return keys.map(k => {
      const [c, i] = k.split('#')
      const lv = SCRIPT_LEVELS.find(l => l.countries.includes(c)) ?? SCRIPT_LEVELS[0]
      return build(c, Number(i), lv.countries)
    }).filter((q): q is Question => !!q)
  },
  cheatsheet(level) {
    return SCRIPT_LEVELS[level].countries.map(c => ({ code: c, text: byCode.get(c)!.clue }))
  },
}
