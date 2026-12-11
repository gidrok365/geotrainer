import type { Mode, Question, T } from '../types'
import { pick, shuffle } from '../types'

type Hemi = 'N' | 'S'
type Time = 'm' | 'n' | 'e'

// Approximate sun azimuth (degrees clockwise from north) outside the tropics.
const AZ: Record<Hemi, Record<Time, number>> = {
  N: { m: 105, n: 180, e: 255 },
  S: { m: 75, n: 0, e: 285 },
}

const TIME_T: Record<Time, T> = {
  m: { ru: 'утро, ~9:00', en: 'morning, ~9:00' },
  n: { ru: 'полдень, ~12:30', en: 'midday, ~12:30' },
  e: { ru: 'вечер, ~16:00', en: 'afternoon, ~16:00' },
}

const PLACES: Record<Hemi, T[]> = {
  N: [{ ru: 'Польша', en: 'Poland' }, { ru: 'Япония', en: 'Japan' }, { ru: 'Канада', en: 'Canada' }, { ru: 'Франция', en: 'France' }, { ru: 'Монголия', en: 'Mongolia' }],
  S: [{ ru: 'Австралия', en: 'Australia' }, { ru: 'Аргентина', en: 'Argentina' }, { ru: 'ЮАР', en: 'South Africa' }, { ru: 'Новая Зеландия', en: 'New Zealand' }, { ru: 'Чили', en: 'Chile' }],
}

const DIRS: T[] = [
  { ru: 'север', en: 'north' }, { ru: 'северо-восток', en: 'north-east' }, { ru: 'восток', en: 'east' }, { ru: 'юго-восток', en: 'south-east' },
  { ru: 'юг', en: 'south' }, { ru: 'юго-запад', en: 'south-west' }, { ru: 'запад', en: 'west' }, { ru: 'северо-запад', en: 'north-west' },
]
const dirName = (az: number): T => DIRS[Math.round((((az % 360) + 360) % 360) / 45) % 8]
const norm = (a: number) => { let x = ((a % 360) + 360) % 360; if (x > 180) x -= 360; return x }

const ARROWS: Record<string, T> = {
  '0': { ru: '⬆ Вверх', en: '⬆ Up' }, '90': { ru: '➡ Вправо', en: '➡ Right' },
  '180': { ru: '⬇ Вниз', en: '⬇ Down' }, '270': { ru: '⬅ Влево', en: '⬅ Left' },
}
const HEMIS: Record<string, T> = {
  N: { ru: 'Северное полушарие', en: 'Northern hemisphere' },
  S: { ru: 'Южное полушарие', en: 'Southern hemisphere' },
}

function topQuestion(thetaN: number, hemi: Hemi, time: Time, placeIdx: number): Question {
  const az = AZ[hemi][time]
  const shadowScreen = thetaN + az + 180
  const place = PLACES[hemi][placeIdx % PLACES[hemi].length]
  const sunDir = dirName(az), shDir = dirName(az + 180)
  const rule: T = time === 'n'
    ? (hemi === 'N'
      ? { ru: 'В северном полушарии в полдень солнце на юге, поэтому тень указывает на север.', en: 'In the northern hemisphere the midday sun is in the south, so shadows point north.' }
      : { ru: 'В южном полушарии в полдень солнце на севере, поэтому тень указывает на юг, а север — в сторону солнца.', en: 'In the southern hemisphere the midday sun is in the north, so shadows point south and north is towards the sun.' })
    : time === 'm'
      ? { ru: 'Утром солнце на востоке, тень падает на запад. Если смотреть вдоль тени, север справа.', en: 'In the morning the sun is in the east and shadows fall west. Looking along the shadow, north is on your right.' }
      : { ru: 'Вечером солнце на западе, тень падает на восток. Если смотреть вдоль тени, север слева.', en: 'In the afternoon the sun is in the west and shadows fall east. Looking along the shadow, north is on your left.' }
  return {
    key: `T|${thetaN}|${hemi}|${time}|${placeIdx}`,
    prompt: { ru: 'В какую сторону экрана север?', en: 'Which way on screen is north?' },
    visual: { type: 'sunTop', shadowAngle: shadowScreen, label: { ru: `${place.ru}, ${TIME_T[time].ru}`, en: `${place.en}, ${TIME_T[time].en}` } },
    options: ['0', '90', '180', '270'],
    labels: ARROWS,
    answer: String(thetaN),
    explain: { ru: `${rule.ru} Солнце: ${sunDir.ru}, тень: ${shDir.ru}.`, en: `${rule.en} Sun: ${sunDir.en}, shadow: ${shDir.en}.` },
  }
}

function viewQuestion(heading: number, hemi: Hemi, time: Time): Question {
  const az = AZ[hemi][time]
  const rel = norm(az - heading)
  const showShadow = Math.abs(rel) > 70
  const sunDir = dirName(az)
  const why: T = time === 'n'
    ? { ru: `В полдень солнце на ${hemi === 'N' ? 'юге → северное' : 'севере → южное'} полушарие.`, en: `At midday the sun is in the ${hemi === 'N' ? 'south → northern' : 'north → southern'} hemisphere.` }
    : { ru: `${time === 'm' ? 'Утром' : 'Вечером'} солнце смещено к ${hemi === 'N' ? 'югу → северное' : 'северу → южное'} полушарие.`, en: `In the ${time === 'm' ? 'morning' : 'afternoon'} the sun leans ${hemi === 'N' ? 'south → northern' : 'north → southern'} hemisphere.` }
  return {
    key: `V|${heading}|${hemi}|${time}`,
    prompt: { ru: 'Какое это полушарие?', en: 'Which hemisphere is this?' },
    visual: { type: 'sunView', heading, sunRel: rel, time: TIME_T[time], showShadow },
    options: ['N', 'S'],
    labels: HEMIS,
    answer: hemi,
    explain: {
      ru: `Камера смотрит на ${dirName(heading).ru}, солнце на направлении «${sunDir.ru}»${showShadow ? ' (видно по тени)' : ''}. ${why.ru} Не работает в тропиках!`,
      en: `The camera faces ${dirName(heading).en}, the sun is to the ${sunDir.en}${showShadow ? ' (judge by the shadow)' : ''}. ${why.en} Doesn't work in the tropics!`,
    },
  }
}

const H4 = [0, 90, 180, 270]
const H8 = [0, 45, 90, 135, 180, 225, 270, 315]
const hemi = (): Hemi => pick(['N', 'S'] as Hemi[])

function gen(level: number): Question {
  switch (level) {
    case 0: return topQuestion(pick(H4), hemi(), 'n', Math.floor(Math.random() * 5))
    case 1: return viewQuestion(pick(H4), hemi(), 'n')
    case 2: return topQuestion(pick(H4), hemi(), pick(['m', 'e'] as Time[]), Math.floor(Math.random() * 5))
    case 3: return viewQuestion(pick(H8), hemi(), 'n')
    default: {
      const t = pick(['m', 'n', 'e'] as Time[])
      if (Math.random() < 0.5) return topQuestion(pick(H4), hemi(), t, Math.floor(Math.random() * 5))
      // Morning/evening hemisphere checks only when facing roughly east/west
      if (t === 'n') return viewQuestion(pick(H8), hemi(), t)
      return viewQuestion(t === 'm' ? 90 : 270, hemi(), t)
    }
  }
}

export const sunMode: Mode = {
  id: 'sun',
  icon: '☀',
  title: { ru: 'Солнце и тени', en: 'Sun & shadows' },
  desc: { ru: 'Найди север и полушарие по солнцу', en: 'Find north and the hemisphere from the sun' },
  levels: [
    { title: { ru: 'Полдень: где север', en: 'Midday: find north' }, desc: { ru: 'Тень в полдень', en: 'Midday shadows' } },
    { title: { ru: 'Полушарие по солнцу', en: 'Hemisphere from the sun' }, desc: { ru: 'Камера + солнце', en: 'Camera + sun' } },
    { title: { ru: 'Утро и вечер', en: 'Morning & afternoon' }, desc: { ru: 'Тень не в полдень', en: 'Shadows off-noon' } },
    { title: { ru: 'Диагонали и тени', en: 'Diagonals & shadows' }, desc: { ru: 'Солнце за спиной', en: 'Sun behind you' } },
    { title: { ru: 'Микс эксперта', en: 'Expert mix' }, desc: { ru: 'Всё вместе', en: 'Everything' } },
  ],
  async generate(level, n) {
    const out: Question[] = []
    const seen = new Set<string>()
    let guard = 0
    while (out.length < n && guard++ < 200) {
      const q = gen(level)
      if (seen.has(q.key) && guard < 150) continue
      seen.add(q.key); out.push(q)
    }
    return shuffle(out)
  },
  async fromKeys(keys) {
    return keys.map(k => {
      const p = k.split('|')
      if (p[0] === 'T') return topQuestion(Number(p[1]), p[2] as Hemi, p[3] as Time, Number(p[4] ?? 0))
      if (p[0] === 'V') return viewQuestion(Number(p[1]), p[2] as Hemi, p[3] as Time)
      return null
    }).filter((q): q is Question => !!q)
  },
  cheatsheet() {
    return [
      { label: { ru: 'Северное полушарие', en: 'Northern hemisphere' }, text: { ru: 'В полдень солнце на юге, тень смотрит на север.', en: 'Midday sun in the south, shadows point north.' } },
      { label: { ru: 'Южное полушарие', en: 'Southern hemisphere' }, text: { ru: 'В полдень солнце на севере, тень смотрит на юг.', en: 'Midday sun in the north, shadows point south.' } },
      { label: { ru: 'Утро / вечер', en: 'Morning / afternoon' }, text: { ru: 'Утром солнце на востоке, вечером на западе. Смещение к югу = север, к северу = юг.', en: 'Morning sun east, afternoon west. Leaning south = northern, leaning north = southern.' } },
      { label: { ru: 'Тропики', en: 'Tropics' }, text: { ru: 'Между ~23° ю.ш. и ~23° с.ш. солнце бывает и на севере, и на юге — правило не работает.', en: 'Between ~23°S and ~23°N the sun can be north or south — the rule breaks.' } },
      { label: { ru: 'В GeoGuessr', en: 'In GeoGuessr' }, text: { ru: 'Компас в углу экрана + положение солнца или тени = полушарие за 2 секунды.', en: 'Compass in the corner + sun or shadow position = hemisphere in 2 seconds.' } },
    ]
  },
}
