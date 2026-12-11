import type { Mode, Question } from '../types'
import { optionsFor, spread } from '../types'
import { ENDING_COUNTRIES, ENDING_LEVELS } from './endingsData'

const byCode = new Map(ENDING_COUNTRIES.map(c => [c.c, c]))

function build(code: string, idx: number, pool: string[]): Question | null {
  const ec = byCode.get(code)
  const name = ec?.names[idx]
  if (!ec || !name) return null
  return {
    key: `${code}#${idx}`,
    prompt: { ru: 'Где этот город?', en: 'Where is this town?' },
    visual: { type: 'name', text: name, theme: idx % 3 },
    options: optionsFor(code, pool),
    answer: code,
    explain: ec.rule,
  }
}

export const endingsMode: Mode = {
  id: 'endings',
  icon: '-ów',
  title: { ru: 'Окончания названий', en: 'Place-name endings' },
  desc: { ru: 'По окончанию города определи страну', en: 'Guess the country from a town’s ending' },
  levels: ENDING_LEVELS.map(l => ({ title: l.title, desc: l.desc })),
  async generate(level, n) {
    const lv = ENDING_LEVELS[level]
    const items: [string, number][] = []
    for (const c of lv.countries) byCode.get(c)!.names.forEach((_, i) => items.push([c, i]))
    return spread(items, n, x => x[0]).map(([c, i]) => build(c, i, lv.countries)!).filter(Boolean)
  },
  async fromKeys(keys) {
    return keys.map(k => {
      const [c, i] = k.split('#')
      const lv = ENDING_LEVELS.find(l => l.countries.includes(c)) ?? ENDING_LEVELS[0]
      return build(c, Number(i), lv.countries)
    }).filter((q): q is Question => !!q)
  },
  cheatsheet(level) {
    return ENDING_LEVELS[level].countries.map(c => ({ code: c, text: byCode.get(c)!.rule }))
  },
}
