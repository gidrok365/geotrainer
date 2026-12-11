import type { Mode, Question, T } from '../types'
import { optionsFor, shuffle, spread } from '../types'

interface Photo { f: string; id: string; u: string }
interface PhotoDb { countries: Record<string, Photo[]> }

const LEVELS: { title: T; desc: T; countries: string[] }[] = [
  { title: { ru: 'Очень разные страны', en: 'Very different countries' }, desc: { ru: 'Япония, Бразилия, США, Индия…', en: 'Japan, Brazil, USA, India…' },
    countries: ['JP', 'BR', 'RU', 'US', 'AU', 'ZA', 'IN', 'TH'] },
  { title: { ru: 'Западная Европа', en: 'Western Europe' }, desc: { ru: 'Франция, Германия, Испания…', en: 'France, Germany, Spain…' },
    countries: ['FR', 'DE', 'ES', 'IT', 'GB', 'NL', 'PT', 'SE'] },
  { title: { ru: 'Восточная Европа', en: 'Eastern Europe' }, desc: { ru: 'Польша, Чехия, Украина…', en: 'Poland, Czechia, Ukraine…' },
    countries: ['PL', 'CZ', 'UA', 'RO', 'HU', 'BG', 'RS', 'LT'] },
  { title: { ru: 'Латинская Америка', en: 'Latin America' }, desc: { ru: 'Мексика, Аргентина, Чили…', en: 'Mexico, Argentina, Chile…' },
    countries: ['MX', 'AR', 'CL', 'CO', 'PE', 'EC', 'UY', 'BR'] },
  { title: { ru: 'Азия и Африка', en: 'Asia & Africa' }, desc: { ru: 'Корея, Тайвань, Кения…', en: 'Korea, Taiwan, Kenya…' },
    countries: ['JP', 'KR', 'TW', 'ID', 'MY', 'PH', 'KE', 'TR'] },
]

const CLUES: Record<string, T> = {
  JP: { ru: 'Левостороннее движение, бетонные столбы с массой проводов, зеркала на перекрёстках.', en: 'Left-hand traffic, concrete poles with lots of wires, convex mirrors at junctions.' },
  BR: { ru: 'Красная почва, жёлтая осевая разметка, стены с граффити.', en: 'Red soil, yellow centre line, walls covered in graffiti.' },
  RU: { ru: 'Панельные дома, широкие дороги, бетонные столбы, белая разметка.', en: 'Panel blocks, wide roads, concrete poles, white markings.' },
  US: { ru: 'Двойная жёлтая осевая, деревянные столбы, широкие дороги, газоны без заборов.', en: 'Double yellow centre line, wooden poles, wide roads, unfenced lawns.' },
  AU: { ru: 'Левостороннее движение, эвкалипты, красная почва в глубинке.', en: 'Left-hand traffic, eucalyptus trees, red soil in the outback.' },
  ZA: { ru: 'Левостороннее, жёлтые линии по краю дороги, заборы и сетки.', en: 'Left-hand traffic, yellow edge lines, fences and walls.' },
  IN: { ru: 'Левостороннее, плотный трафик, тук-туки, деванагари и английский.', en: 'Left-hand traffic, dense traffic, tuk-tuks, Devanagari and English.' },
  TH: { ru: 'Левостороннее, бетонные столбы с клубками проводов, тайское письмо.', en: 'Left-hand traffic, concrete poles with tangled wires, Thai script.' },
  FR: { ru: 'Белая разметка, черепица, белые столбики с красным отражателем.', en: 'White markings, tiled roofs, white bollards with red reflectors.' },
  DE: { ru: 'Ухоженные дома, белые столбики с чёрной полосой, ß на вывесках.', en: 'Tidy houses, white bollards with a black band, ß on signs.' },
  ES: { ru: 'Сухой пейзаж, оранжевая черепица, балконы.', en: 'Dry landscape, orange tiled roofs, balconies.' },
  IT: { ru: 'Узкие улицы, ставни, тёплые цвета фасадов.', en: 'Narrow streets, shutters, warm façade colours.' },
  GB: { ru: 'Левостороннее, двойные жёлтые линии у бордюра, кирпичные дома.', en: 'Left-hand traffic, double yellow kerb lines, brick houses.' },
  NL: { ru: 'Красные велодорожки, кирпич, плоский рельеф.', en: 'Red cycle lanes, brick, flat land.' },
  PT: { ru: 'Брусчатка, белые дома, плитка азулежу.', en: 'Cobblestones, white houses, azulejo tiles.' },
  SE: { ru: 'Красные деревянные дома, леса, широкие обочины.', en: 'Red wooden houses, forests, wide verges.' },
  PL: { ru: 'Бетонные столбы с отверстиями, черепица, польские буквы.', en: 'Concrete poles with holes, tiled roofs, Polish letters.' },
  CZ: { ru: 'Холмы, черепичные крыши, чешские ř/ě на вывесках.', en: 'Hills, tiled roofs, Czech ř/ě on signs.' },
  UA: { ru: 'Кириллица с і/ї, бетонные столбы, побелённые бордюры.', en: 'Cyrillic with і/ї, concrete poles, whitewashed kerbs.' },
  RO: { ru: 'Буквы ș/ț, бетонные столбы, ворота у частных домов.', en: 'Letters ș/ț, concrete poles, gates in front of houses.' },
  HU: { ru: 'Буквы ő/ű, «utca» на табличках.', en: 'Letters ő/ű, «utca» on signs.' },
  BG: { ru: 'Кириллица с частой «ъ», старые панельки.', en: 'Cyrillic with frequent «ъ», old panel blocks.' },
  RS: { ru: 'Кириллица и латиница вперемешку, ћ/ђ.', en: 'Mixed Cyrillic and Latin, ћ/ђ.' },
  LT: { ru: 'Буквы ė/ų, равнины, «gatvė».', en: 'Letters ė/ų, flat land, «gatvė».' },
  MX: { ru: 'Яркие фасады, топес (лежачие), испанский.', en: 'Colourful façades, speed bumps (topes), Spanish.' },
  AR: { ru: 'Широкие проспекты, плоский пейзаж, испанский.', en: 'Wide avenues, flat landscape, Spanish.' },
  CL: { ru: 'Горы на фоне, испанский, аккуратные дороги.', en: 'Mountains in the background, Spanish, neat roads.' },
  CO: { ru: 'Горный рельеф, кирпичные дома, жёлтые номера машин.', en: 'Hilly terrain, brick houses, yellow car plates.' },
  PE: { ru: 'Пустыня на побережье, недостроенные дома, мототакси.', en: 'Coastal desert, unfinished houses, mototaxis.' },
  EC: { ru: 'Горы и вулканы, испанский, бетонные дома.', en: 'Mountains and volcanoes, Spanish, concrete houses.' },
  UY: { ru: 'Плоский рельеф, низкие дома, испанский.', en: 'Flat landscape, low-rise houses, Spanish.' },
  KR: { ru: 'Хангыль, высотки-«коробки», аккуратные дороги.', en: 'Hangul, boxy apartment towers, neat roads.' },
  TW: { ru: 'Традиционные иероглифы, скутеры, аркады у домов.', en: 'Traditional characters, scooters, arcaded sidewalks.' },
  ID: { ru: 'Левостороннее, мотобайки, «Toko», красная черепица.', en: 'Left-hand traffic, motorbikes, «Toko», red tiles.' },
  MY: { ru: 'Левостороннее, «Kedai», чёрно-белые бордюры.', en: 'Left-hand traffic, «Kedai», black-and-white kerbs.' },
  PH: { ru: 'Джипни, английский, баскетбольные кольца у дорог.', en: 'Jeepneys, English signs, roadside basketball hoops.' },
  KE: { ru: 'Левостороннее, красная почва, матату.', en: 'Left-hand traffic, red soil, matatu minibuses.' },
  TR: { ru: 'Буквы ı/ş/ğ, мечети, многоэтажки.', en: 'Letters ı/ş/ğ, mosques, apartment blocks.' },
}

let db: PhotoDb | null = null
let loading: Promise<PhotoDb> | null = null

export function loadPhotoDb(): Promise<PhotoDb> {
  if (db) return Promise.resolve(db)
  if (!loading) {
    loading = fetch('photos.json', { cache: 'no-cache' })
      .then(r => (r.ok ? r.json() : { countries: {} }))
      .catch(() => ({ countries: {} }))
      .then((d: PhotoDb) => (db = d && d.countries ? d : { countries: {} }))
  }
  return loading
}

/** Countries of a level that actually have photos on the server. */
export function levelAvailable(level: number): string[] {
  if (!db) return []
  return LEVELS[level].countries.filter(c => (db!.countries[c]?.length ?? 0) >= 3)
}

function preload(src: string) { const im = new Image(); im.decoding = 'async'; im.src = src }

function build(code: string, p: Photo, pool: string[]): Question {
  return {
    key: `${code}#${p.id}`,
    prompt: { ru: 'Какая это страна?', en: 'Which country is this?' },
    visual: { type: 'photo', src: p.f, credit: p.u, link: `https://www.mapillary.com/app/?pKey=${p.id}` },
    options: optionsFor(code, pool),
    answer: code,
    explain: CLUES[code] ?? { ru: '', en: '' },
  }
}

export const photosMode: Mode = {
  id: 'photos',
  icon: '📷',
  title: { ru: 'Фото улиц', en: 'Street photos' },
  desc: { ru: 'Реальные фото Mapillary: крыши, столбы, разметка', en: 'Real Mapillary photos: roofs, poles, markings' },
  levels: LEVELS.map(l => ({ title: l.title, desc: l.desc })),
  async generate(level, n) {
    await loadPhotoDb()
    const avail = levelAvailable(level)
    if (avail.length < 4) return []
    const items: [string, Photo][] = []
    for (const c of avail) for (const p of shuffle(db!.countries[c]).slice(0, 6)) items.push([c, p])
    const qs = spread(items, n, x => x[0]).map(([c, p]) => build(c, p, avail))
    qs.slice(0, 3).forEach(q => q.visual.type === 'photo' && preload(q.visual.src))
    return qs
  },
  async fromKeys(keys) {
    await loadPhotoDb()
    const out: Question[] = []
    for (const k of keys) {
      const [c, id] = k.split('#')
      const p = db!.countries[c]?.find(x => x.id === id)
      if (!p) continue
      const lv = LEVELS.findIndex(l => l.countries.includes(c))
      const pool = levelAvailable(lv < 0 ? 0 : lv)
      out.push(build(c, p, pool.length >= 4 ? pool : LEVELS[lv < 0 ? 0 : lv].countries))
    }
    return out
  },
  cheatsheet(level) {
    return LEVELS[level].countries.map(c => ({ code: c, text: CLUES[c] }))
  },
}

export { preload }
