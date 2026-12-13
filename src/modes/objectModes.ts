// Quiz modes built from drawn objects: bollards, hydrants, blurred plates.
import type { Mode, Question, T, Visual } from '../types'
import { shuffle, spread } from '../types'
import { BOLLARDS, BOLLARD_LEVELS, HYDRANTS, HYDRANT_LEVELS } from '../objects'
import type { ObjItem } from '../objects'
import { PLATE_FACTS } from '../facts'
import type { PlateSpec } from '../facts'

interface LevelSpec { title: T; desc: T; codes: string[] }

function makeMode<S>(cfg: {
  id: string; icon: string; title: T; desc: T; prompt: T
  items: ObjItem<S>[]; levels: LevelSpec[]; visual: (s: S) => Visual
}): Mode {
  const byCode = new Map(cfg.items.map(i => [i.code, i]))
  const all = cfg.items.map(i => i.code)

  function build(code: string, pool: string[]): Question | null {
    const it = byCode.get(code)
    if (!it) return null
    const banned = new Set([code, ...(it.alike ?? [])])
    // distractors: same level first, then anything else that does not look the same
    const wrong = [...shuffle(pool), ...shuffle(all)].filter((c, i, a) => !banned.has(c) && a.indexOf(c) === i).slice(0, 3)
    return {
      key: code,
      prompt: cfg.prompt,
      visual: cfg.visual(it.spec),
      options: shuffle([code, ...wrong]),
      answer: code,
      explain: it.clue,
    }
  }

  return {
    id: cfg.id, icon: cfg.icon, title: cfg.title, desc: cfg.desc,
    levels: cfg.levels.map(l => ({ title: l.title, desc: l.desc })),
    async generate(level, n) {
      const codes = cfg.levels[level].codes.filter(c => byCode.has(c))
      return spread(codes, n, c => c).map(c => build(c, codes)!).filter(Boolean)
    },
    async fromKeys(keys) {
      return keys.map(k => build(k, cfg.levels.find(l => l.codes.includes(k))?.codes ?? all)).filter((q): q is Question => !!q)
    },
    cheatsheet(level) {
      return cfg.levels[level].codes.filter(c => byCode.has(c)).map(c => ({ code: c, text: byCode.get(c)!.clue }))
    },
  }
}

export const bollardsMode = makeMode({
  id: 'bollards', icon: '▮',
  title: { ru: 'Столбики', en: 'Bollards' },
  desc: { ru: 'Дорожные столбики: цвет, отражатель, форма верха', en: 'Roadside bollards: colour, reflector, top shape' },
  prompt: { ru: 'Чей это столбик?', en: 'Whose bollard is this?' },
  items: BOLLARDS, levels: BOLLARD_LEVELS,
  visual: spec => ({ type: 'bollard', spec }),
})

export const hydrantsMode = makeMode({
  id: 'hydrants', icon: '🧯',
  title: { ru: 'Гидранты', en: 'Hydrants' },
  desc: { ru: 'Пожарные гидранты и их таблички', en: 'Fire hydrants and their marker plates' },
  prompt: { ru: 'Где стоит этот гидрант?', en: 'Where is this hydrant?' },
  items: HYDRANTS, levels: HYDRANT_LEVELS,
  visual: spec => ({ type: 'hydrant', spec }),
})

// Plates: one item per country of each fact; countries in the same fact count as look-alikes.
const LOOKALIKE: Record<string, string[]> = { NL: ['LU'], LU: ['NL'], GB: ['CY'], CY: ['GB'], FR: ['IT'], IT: ['FR'], KE: ['GB'] }
const PLATE_ITEMS: ObjItem<PlateSpec>[] = PLATE_FACTS.flatMap(f => f.codes.map(c => ({
  code: c, spec: f.plate, clue: f.text,
  alike: [...f.codes.filter(x => x !== c), ...(LOOKALIKE[c] ?? [])],
})))

export const platesMode = makeMode({
  id: 'plates', icon: '▭',
  title: { ru: 'Номера', en: 'Licence plates' },
  desc: { ru: 'Номер размыт, но цвет и полосы видны', en: 'The plate is blurred, but colours and strips show' },
  prompt: { ru: 'Из какой страны машина?', en: 'Which country is this car from?' },
  items: PLATE_ITEMS,
  levels: [
    { title: { ru: 'Яркие цвета', en: 'Bold colours' }, desc: { ru: 'Жёлтые, чёрные, Меркосур', en: 'Yellow, black, Mercosur' },
      codes: ['NL', 'GB', 'CO', 'MY', 'BR', 'JP', 'IL'] },
    { title: { ru: 'Полосы ЕС и не только', en: 'EU strips and more' }, desc: { ru: 'Две полосы, жёлтая полоса, красная рамка', en: 'Two strips, a yellow strip, a red border' },
      codes: ['FR', 'PT', 'DK', 'UA', 'NO', 'TR', 'RU'] },
    { title: { ru: 'Все номера', en: 'All plates' }, desc: { ru: 'Весь набор вперемешку', en: 'Everything mixed' },
      codes: PLATE_ITEMS.map(i => i.code) },
  ],
  visual: spec => ({ type: 'plate', spec }),
})
