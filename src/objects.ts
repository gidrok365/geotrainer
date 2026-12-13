// Schematic street furniture: bollards, hydrants, Street View car details.
// Drawn by the app (no photos). Facts are cross-checked community GeoGuessr metas;
// they describe the most common design, not every post in a country.
import type { T } from './types'

export interface Reflector { shape: 'rect' | 'circle' | 'dots2' | 'square' | 'strip'; color: string; y: number; h?: number }
export interface BollardSpec {
  body: string
  profile: 'flat' | 'round' | 'tri' | 'square'
  top: 'slant' | 'point' | 'round' | 'flat'
  cap?: string                                   // colour of the top band / cap
  band?: { color: string; y: number; h: number; slant?: boolean }
  stripes?: string                               // alternating stripe colour (concrete posts)
  reflectors: Reflector[]
  outside?: boolean                              // reflector attached on the surface (Austria/Slovenia)
  w?: number                                     // body width override (thin posts)
}

export interface ObjItem<S> {
  code: string           // answer
  alike?: string[]       // countries with the same look: never offered as wrong options
  spec: S
  clue: T
  unique?: boolean       // a strong, one-country clue
}

const W = '#f4f4f0', BLACK = '#1b1b1b', RED = '#d32f2f', ORANGE = '#ff8f00', YELLOW = '#ffc400', DRED = '#7b1f2a'

export const BOLLARDS: ObjItem<BollardSpec>[] = [
  { code: 'NO', unique: true,
    spec: { body: BLACK, profile: 'flat', top: 'flat', reflectors: [{ shape: 'rect', color: YELLOW, y: 14, h: 26 }] },
    clue: { ru: 'Чёрный столбик с жёлтым прямоугольным отражателем — Норвегия. В Европе чёрный корпус почти не встречается.', en: 'Black post with a yellow rectangular reflector — Norway. A black body is rare elsewhere in Europe.' } },
  { code: 'DE', unique: true,
    spec: { body: W, profile: 'flat', top: 'slant', band: { color: BLACK, y: 6, h: 34, slant: true }, reflectors: [{ shape: 'rect', color: '#fafafa', y: 16, h: 16 }] },
    clue: { ru: 'Белый, скошенная чёрная полоса сверху с белым вытянутым отражателем (с другой стороны — две белые точки). Германия.', en: 'White, slanted black band at the top with a white elongated reflector (two white dots on the other side). Germany.' } },
  { code: 'AT', alike: ['SI'],
    spec: { body: W, profile: 'flat', top: 'round', cap: BLACK, reflectors: [{ shape: 'rect', color: DRED, y: 22, h: 22 }], outside: true },
    clue: { ru: 'Чёрная «шапка» сверху и тёмно-красный, почти бордовый отражатель, прикрученный поверх корпуса. Австрия (похожие — в Словении).', en: 'Black cap and a dark red, almost maroon reflector attached on the surface. Austria (similar in Slovenia).' } },
  { code: 'SI', alike: ['AT'],
    spec: { body: W, profile: 'flat', top: 'round', cap: BLACK, reflectors: [{ shape: 'rect', color: RED, y: 22, h: 20 }], outside: true },
    clue: { ru: 'Чёрная шапка и накладной красный отражатель — Словения (семейство как в Австрии; у Австрии отражатель темнее).', en: 'Black cap and an attached red reflector — Slovenia (same family as Austria; Austria’s reflector is darker).' } },
  { code: 'IT',
    spec: { body: W, profile: 'tri', top: 'flat', cap: BLACK, reflectors: [{ shape: 'rect', color: RED, y: 22, h: 18 }] },
    clue: { ru: 'Треугольный в сечении белый столбик, чёрный верх, красный отражатель утоплен в корпус. Италия.', en: 'Triangular white post, black top, red reflector set into the body. Italy.' } },
  { code: 'FR', unique: true,
    spec: { body: W, profile: 'round', top: 'point', band: { color: RED, y: 14, h: 12 }, reflectors: [] },
    clue: { ru: 'Круглый белый столбик с заострённой верхушкой и красной полосой. Франция.', en: 'Round white post with a pointed top and a red band. France.' } },
  { code: 'PL', alike: ['UA'],
    spec: { body: W, profile: 'flat', top: 'round', band: { color: RED, y: 12, h: 22 }, reflectors: [{ shape: 'rect', color: '#fafafa', y: 16, h: 14 }] },
    clue: { ru: 'Белый с широкой красной полосой, обёрнутой вокруг столбика. Польша (то же семейство в Закарпатье, Украина).', en: 'White with a wide red band wrapped around the post. Poland (same family in Zakarpattia, Ukraine).' } },
  { code: 'CZ', alike: ['SK'],
    spec: { body: W, profile: 'flat', top: 'slant', band: { color: BLACK, y: 6, h: 40, slant: true }, reflectors: [{ shape: 'dots2', color: ORANGE, y: 18 }] },
    clue: { ru: 'Чёрная полоса сверху и ДВА оранжевых круглых отражателя. Чехия и Словакия.', en: 'Black band and TWO round orange reflectors. Czechia and Slovakia.' } },
  { code: 'HU',
    spec: { body: W, profile: 'flat', top: 'round', band: { color: BLACK, y: 6, h: 34 }, reflectors: [{ shape: 'rect', color: RED, y: 14, h: 18 }] },
    clue: { ru: 'Похож на немецкий, но верх скруглён, а отражатель красный. Венгрия.', en: 'Like the German one but with a rounded top and a red reflector. Hungary.' } },
  { code: 'BE',
    spec: { body: W, profile: 'flat', top: 'flat', reflectors: [{ shape: 'rect', color: YELLOW, y: 14, h: 22 }] },
    clue: { ru: 'Белый с жёлтым прямоугольным отражателем, полосы сверху НЕТ. Бельгия.', en: 'White with a yellow rectangular reflector and NO top stripe. Belgium.' } },
  { code: 'DK',
    spec: { body: W, profile: 'flat', top: 'flat', band: { color: ORANGE, y: 4, h: 8 }, reflectors: [{ shape: 'rect', color: YELLOW, y: 18, h: 20 }] },
    clue: { ru: 'Белый, жёлтый отражатель И оранжевая полоска у верха. Дания (у Бельгии полоски нет).', en: 'White, yellow reflector AND an orange stripe near the top. Denmark (Belgium has no stripe).' } },
  { code: 'ES',
    spec: { body: W, profile: 'flat', top: 'slant', band: { color: BLACK, y: 6, h: 34, slant: true }, reflectors: [{ shape: 'rect', color: ORANGE, y: 16, h: 16 }] },
    clue: { ru: 'Жёлто-оранжевый отражатель спереди, сзади обычно две белые точки. Испания.', en: 'Yellow-orange front reflector, usually two white dots on the back. Spain.' } },
  { code: 'GR',
    spec: { body: W, profile: 'flat', top: 'flat', reflectors: [{ shape: 'square', color: RED, y: 12 }] },
    clue: { ru: 'Квадратный красный отражатель спереди и квадратный белый сзади. Греция.', en: 'Square red reflector on the front, square white one on the back. Greece.' } },
  { code: 'TR', alike: ['RO'],
    spec: { body: W, profile: 'flat', top: 'flat', w: 30, reflectors: [{ shape: 'rect', color: RED, y: 12, h: 20 }] },
    clue: { ru: 'Тонкий прямоугольный белый столбик с одним красным отражателем. Турция (изредка такие же в Румынии).', en: 'Thin rectangular white post with a single red reflector. Turkey (rarely the same in Romania).' } },
  { code: 'AU', alike: ['NZ'],
    spec: { body: W, profile: 'round', top: 'round', reflectors: [{ shape: 'rect', color: RED, y: 12, h: 18 }] },
    clue: { ru: 'Белый столбик с красным прямоугольным отражателем спереди (сзади серый/белый). Австралия.', en: 'White post with a red rectangular front reflector (grey/white on the back). Australia.' } },
  { code: 'NZ', alike: ['AU'],
    spec: { body: W, profile: 'flat', top: 'flat', w: 32, band: { color: RED, y: 6, h: 14 }, reflectors: [{ shape: 'strip', color: '#e0e0e0', y: 26, h: 18 }] },
    clue: { ru: 'Плоский узкий столбик: красная полоса обёрнута вокруг верха + отдельный тонкий светлый отражатель. Новая Зеландия.', en: 'Flat, narrow post: a red band wrapped round the top plus a separate slim pale reflector. New Zealand.' } },
  { code: 'TH', alike: ['LA'], unique: true,
    spec: { body: W, profile: 'square', top: 'flat', stripes: BLACK, reflectors: [] },
    clue: { ru: 'Квадратный бетонный столбик в чёрно-белую полоску, чёрного столько же, сколько белого. Таиланд (в Лаосе похожие, но чёрного чуть меньше).', en: 'Square concrete post with black-and-white stripes, equal amounts of each. Thailand (Laos is similar, slightly less black).' } },
]

export const BOLLARD_LEVELS: { title: T; desc: T; codes: string[] }[] = [
  { title: { ru: 'Самые узнаваемые', en: 'The most recognisable' }, desc: { ru: 'Норвегия, Германия, Франция, Таиланд…', en: 'Norway, Germany, France, Thailand…' },
    codes: ['NO', 'DE', 'FR', 'TH', 'PL', 'AU'] },
  { title: { ru: 'Западная и Южная Европа', en: 'Western & Southern Europe' }, desc: { ru: 'Бельгия, Дания, Испания, Италия, Греция', en: 'Belgium, Denmark, Spain, Italy, Greece' },
    codes: ['BE', 'DK', 'ES', 'IT', 'GR', 'FR', 'DE'] },
  { title: { ru: 'Центральная Европа', en: 'Central Europe' }, desc: { ru: 'Австрия, Словения, Чехия, Венгрия, Польша', en: 'Austria, Slovenia, Czechia, Hungary, Poland' },
    codes: ['AT', 'SI', 'CZ', 'HU', 'PL', 'DE'] },
  { title: { ru: 'Двойники', en: 'Look-alikes' }, desc: { ru: 'Австралия/Н. Зеландия, Турция/Греция, Бельгия/Дания', en: 'Australia/NZ, Turkey/Greece, Belgium/Denmark' },
    codes: ['AU', 'NZ', 'TR', 'GR', 'BE', 'DK', 'AT', 'HU'] },
  { title: { ru: 'Все столбики', en: 'All bollards' }, desc: { ru: 'Весь набор вперемешку', en: 'Everything mixed' },
    codes: BOLLARDS.map(b => b.code) },
]

// ---------------- Hydrants ----------------
export interface HydrantSpec {
  kind: 'pillar' | 'squat' | 'slim' | 'sign'
  body?: string
  cap?: string
  outlets?: number
  sign?: { bg: string; fg: string; border?: string; text: string; sub?: string }
}

export const HYDRANTS: ObjItem<HydrantSpec>[] = [
  { code: 'HR', unique: true,
    spec: { kind: 'slim', body: '#1e63c8', cap: '#1e63c8', outlets: 2 },
    clue: { ru: 'Узкий СИНИЙ гидрант — визитная карточка Хорватии. Новые модели с меньшей верхушкой, но тоже синие.', en: 'A narrow BLUE hydrant is Croatia’s trademark. Newer models have a smaller top but stay blue.' } },
  { code: 'HU',
    spec: { kind: 'pillar', body: '#d32f2f', cap: '#d32f2f', outlets: 2 },
    clue: { ru: 'Красные наземные гидранты по всей стране — частая подсказка для Венгрии (похожий силуэт встречается и у соседей).', en: 'Red above-ground hydrants everywhere are a common Hungary clue (similar shapes exist in neighbours).' } },
  { code: 'US', alike: ['CA'],
    spec: { kind: 'squat', body: '#f2c200', cap: '#d32f2f', outlets: 3 },
    clue: { ru: 'Низкий «пожарный кран» с боковыми выходами и пятигранной гайкой; цвет разный (жёлтый, красный, с цветной крышкой). США и Канада.', en: 'Short fire plug with side outlets and a pentagon nut; colours vary (yellow, red, coloured caps). USA and Canada.' } },
  { code: 'JP',
    spec: { kind: 'sign', sign: { bg: '#d32f2f', fg: '#fff', text: '消火栓', sub: 'HYDRANT' } },
    clue: { ru: 'Красная табличка «消火栓» над люком; наземные гидранты красные. В Саппоро (Хоккайдо) — жёлтые.', en: 'Red «消火栓» sign above a cover; above-ground hydrants are red. In Sapporo (Hokkaido) they are yellow.' } },
  { code: 'GB', alike: ['IE'],
    spec: { kind: 'sign', sign: { bg: '#f7c600', fg: '#111', text: 'H', sub: '100  12.5' } },
    clue: { ru: 'Гидранты подземные, на стене или столбике — жёлтая табличка с чёрной «H» и двумя числами. Великобритания (похоже в Ирландии).', en: 'Hydrants are underground; a yellow plate with a black «H» and two numbers marks them. UK (similar in Ireland).' } },
  { code: 'DE', alike: ['AT', 'CH'],
    spec: { kind: 'sign', sign: { bg: '#fff', fg: '#d32f2f', border: '#d32f2f', text: 'H', sub: '80  4.2' } },
    clue: { ru: 'Белая табличка с красной рамкой и красной «H» — указатель подземного гидранта. Германия (такие же в Австрии и Швейцарии).', en: 'White plate with a red border and a red «H» marks an underground hydrant. Germany (also Austria, Switzerland).' } },
  { code: 'RU', alike: ['BY', 'KZ'],
    spec: { kind: 'sign', sign: { bg: '#d32f2f', fg: '#fff', text: 'ПГ', sub: 'К-150  Н-10' } },
    clue: { ru: 'Красная табличка «ПГ» (пожарный гидрант) с расстояниями — Россия и соседи по СНГ.', en: 'Red «ПГ» plate (fire hydrant) with distances — Russia and CIS neighbours.' } },
]

export const HYDRANT_LEVELS: { title: T; desc: T; codes: string[] }[] = [
  { title: { ru: 'Гидранты и таблички', en: 'Hydrants & plates' }, desc: { ru: 'Хорватия, США, Британия, Германия…', en: 'Croatia, USA, UK, Germany…' },
    codes: HYDRANTS.map(h => h.code) },
]

// ---------------- Street View car & camera (encyclopedia only) ----------------
export type CarDetail = 'snorkel' | 'follow' | 'rack' | 'flush' | 'none'
