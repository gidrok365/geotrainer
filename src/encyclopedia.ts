// GeoGuessr encyclopedia: hand-written articles + sections compiled from the quiz data.
import type { T } from './types'
import type { BollardSpec, HydrantSpec, CarDetail } from './objects'
import type { PlateSpec } from './facts'
import { BOLLARDS, HYDRANTS } from './objects'
import { PLATE_FACTS, DRIVE_LEFT } from './facts'
import { SCRIPT_COUNTRIES } from './modes/scriptsData'
import { ENDING_COUNTRIES } from './modes/endingsData'
import { COUNTRIES } from './countries'

export type Draw =
  | { kind: 'bollard'; spec: BollardSpec }
  | { kind: 'hydrant'; spec: HydrantSpec }
  | { kind: 'plate'; spec: PlateSpec }
  | { kind: 'car'; detail: CarDetail }

export interface Entry { title?: T; codes?: string[]; text: T; draw?: Draw }
export interface Section { id: string; icon: string; title: T; intro: T; entries: Entry[] }

const t = (ru: string, en: string): T => ({ ru, en })

const STRATEGY: Section = {
  id: 'strategy', icon: '🧭', title: t('Как разбирать локацию', 'How to read a location'),
  intro: t('Порядок, в котором опытные игроки сужают круг. Каждый шаг отсекает часть мира — не пытайся сразу угадать город.',
    'The order experienced players use to narrow things down. Each step removes part of the world — don’t jump to a city.'),
  entries: [
    { title: t('1. Сторона движения', '1. Driving side'), text: t('Посмотри на машины, разметку и знаки на обочине. Левостороннее движение сразу оставляет ~20 стран (см. раздел «Сторона движения»).', 'Look at traffic, markings and which side signs face. Left-hand traffic leaves only ~20 countries (see «Driving side»).') },
    { title: t('2. Солнце и полушарие', '2. Sun and hemisphere'), text: t('Солнце на севере в полдень — южное полушарие, на юге — северное. У экватора солнце почти в зените, тени короткие.', 'A sun in the north at midday means the southern hemisphere, in the south — the northern one. Near the equator it is high and shadows are short.') },
    { title: t('3. Письменность и язык', '3. Script and language'), text: t('Алфавит отсекает регион (кириллица, тайское, хангыль…), а отдельные буквы и окончания дают страну (ł → Польша, ő → Венгрия, -ești → Румыния).', 'The alphabet gives the region (Cyrillic, Thai, Hangul…), and individual letters and endings give the country (ł → Poland, ő → Hungary, -ești → Romania).') },
    { title: t('4. Машина и камера', '4. Car and camera'), text: t('Посмотри вниз: видна ли машина, багажник, шноркель, машина сопровождения. Поколение камеры подсказывает, когда и где снимали.', 'Look down: is the car visible, a roof rack, a snorkel, an escort car? The camera generation hints at when and where it was shot.') },
    { title: t('5. Номера, столбики, гидранты, столбы', '5. Plates, bollards, hydrants, poles'), text: t('Эти «мелочи» стандартизированы по странам и не врут: жёлтый номер, чёрный столбик, синий гидрант — почти готовый ответ.', 'These «small things» are standardised per country: a yellow plate, a black bollard, a blue hydrant are almost an answer.') },
    { title: t('6. Разметка и знаки', '6. Markings and signs'), text: t('Цвет центральной линии, форма предупреждающих знаков, цвет указателей трасс.', 'Centre-line colour, warning-sign shape, motorway sign colours.') },
    { title: t('7. Природа и архитектура', '7. Nature and architecture'), text: t('Цвет почвы, растительность, крыши и заборы — уточняют регион внутри страны.', 'Soil colour, vegetation, roofs and fences — narrow down the region within a country.') },
    { title: t('8. Ставь метку с умом', '8. Place the pin wisely'), text: t('Не уверен между двумя странами — ставь на границе или в центре «массы» вероятных мест. Очки начисляются за расстояние.', 'Unsure between two countries? Pin near the border or the centre of the likely area. Points are about distance.') },
  ],
}

const DRIVING: Section = {
  id: 'driving', icon: '⇆', title: t('Сторона движения', 'Driving side'),
  intro: t('Самая быстрая проверка. По умолчанию мир правосторонний; запомни левосторонние страны.', 'The quickest check. The world drives on the right by default; memorise the left-hand countries.'),
  entries: [
    { title: t('Левостороннее движение', 'Left-hand traffic'), text: DRIVE_LEFT },
    { title: t('Ловушки', 'Traps'), text: t('Виргинские острова США — левостороннее движение, хотя машины американские (руль слева). В Самоа перешли на левостороннее в 2009 году. Остальные страны Америки и континентальной Европы — правосторонние.', 'The US Virgin Islands drive on the left with American left-hand-drive cars. Samoa switched to the left in 2009. The rest of the Americas and continental Europe drive on the right.') },
    { title: t('Как определить без машин', 'How to tell without traffic'), text: t('Знаки стоят на той стороне, по которой едут. Двойная/сплошная линия — по центру; на дорогах с одной полосой смотри на развороты знаков и припаркованные машины.', 'Signs stand on the side traffic drives on. On single-lane roads look at which way signs face and at parked cars.') },
  ],
}

const SUN: Section = {
  id: 'sun', icon: '☀', title: t('Солнце и полушарие', 'Sun and hemisphere'),
  intro: t('Компас в углу экрана + солнце или тени = полушарие.', 'The compass in the corner + the sun or shadows = the hemisphere.'),
  entries: [
    { title: t('Основное правило', 'The basic rule'), text: t('Северное полушарие: в середине дня солнце на юге, тени падают на север. Южное: солнце на севере, тени на юг.', 'Northern hemisphere: around midday the sun is in the south and shadows point north. Southern: the sun is in the north, shadows point south.') },
    { title: t('Тропики', 'The tropics'), text: t('Между тропиками (≈23° с.ш. и ю.ш.) солнце может быть с любой стороны в зависимости от сезона. Высокое солнце и короткие тени — признак тропиков, но не полушария.', 'Between the tropics (≈23° N and S) the sun can be on either side depending on season. A high sun and short shadows point to the tropics, not to a hemisphere.') },
    { title: t('Утро и вечер', 'Morning and evening'), text: t('Утром солнце на востоке, вечером на западе — тогда правило север/юг не работает. Смотри, насколько солнце низко и в какую сторону отклоняется.', 'In the morning the sun is in the east, in the evening in the west — then the north/south rule doesn’t apply. Check how low it is and which way it leans.') },
    { title: t('Длина тени', 'Shadow length'), text: t('Длинные тени в полдень — высокие широты (Скандинавия, Канада, Патагония) или зима.', 'Long shadows at midday mean high latitudes (Scandinavia, Canada, Patagonia) or winter.') },
  ],
}

const CAR: Section = {
  id: 'car', icon: '🚙', title: t('Машина Google и камера', 'Google car and camera'),
  intro: t('Часть машины часто видна внизу кадра. Мета по машинам меняется с каждой новой съёмкой — это подсказка, а не закон.',
    'Part of the car is often visible at the bottom of the frame. Car meta changes with every new drive — treat it as a hint, not a law.'),
  entries: [
    { title: t('Шноркель — Кения', 'Snorkel — Kenya'), codes: ['KE'], draw: { kind: 'car', detail: 'snorkel' },
      text: t('Чёрная труба воздухозаборника (шноркель) спереди справа у машины — классическая примета Кении. В новых съёмках может быть шноркель, антенна, оба или ничего.', 'A black air-intake pipe (snorkel) on the front right of the car is the classic Kenya clue. Newer coverage may show a snorkel, an antenna, both or neither.') },
    { title: t('Машина сопровождения — Нигерия', 'Escort car — Nigeria'), codes: ['NG'], draw: { kind: 'car', detail: 'follow' },
      text: t('За машиной Google часто едет машина сопровождения/полиции (обычно белая, бывает чёрная или внедорожник). Сама машина — крупный пикап, иногда с багажником в жёлто-чёрную полоску.', 'An escort/police car often follows the Google car (usually white, sometimes black or an SUV). The Google car is a large pickup, sometimes with a yellow-and-black roof rack.') },
    { title: t('Чёрный багажник — Африка', 'Black roof rack — Africa'), codes: ['GH', 'SN', 'KE', 'NG'], draw: { kind: 'car', detail: 'rack' },
      text: t('Чёрный багажник с толстыми поперечинами виден во многих африканских съёмках: Гана, Сенегал, Кения, Нигерия.', 'A black roof rack with chunky crossbars shows up across African coverage: Ghana, Senegal, Kenya, Nigeria.') },
    { title: t('Без багажника, камера «вровень» — Gen 4', 'No rack, flush mount — Gen 4'), draw: { kind: 'car', detail: 'flush' },
      text: t('Камера на гладкой крыше без видимого багажника обычно означает новую машину поколения Gen 4 — чаще США, Европа, Япония.', 'A camera on a smooth roof with no visible rack usually means a newer Gen 4 car — mostly the US, Europe and Japan.') },
    { title: t('Gen 2', 'Gen 2'), text: t('Старая размытая съёмка с блёклыми цветами и светлым ореолом внизу. Остаётся там, где давно не переснимали.', 'Old blurry imagery with washed-out colours and a pale halo at the bottom. Remains where coverage hasn’t been refreshed.') },
    { title: t('Gen 3', 'Gen 3'), text: t('Самое распространённое поколение. Нормальная резкость, иногда «разрывы» и швы на небе и высоких объектах.', 'The most widespread generation. Decent sharpness, occasional stitching rifts in the sky and on tall objects.') },
    { title: t('Gen 4', 'Gen 4'), text: t('Новая чёткая съёмка с насыщенными цветами (примерно с 2017 года). Чем больше Gen 4 в стране, тем свежее покрытие.', 'Newer crisp imagery with rich colours (since about 2017). The more Gen 4 a country has, the fresher its coverage.') },
    { title: t('Трекер (рюкзак)', 'Trekker (backpack)'), text: t('Съёмка пешком: тропы, парки, достопримечательности. Внизу виден человек или его тень — значит, не дорога и метку ставить рядом с туристическим местом.', 'Shot on foot: trails, parks, landmarks. A person or their shadow below means it’s not a road — pin near a tourist site.') },
    { title: t('Размытие лиц и номеров', 'Face and plate blur'), text: t('Google размывает лица и номера, но цвет, форма и полосы на номере остаются видны — тренируйся в разделе «Номера».', 'Google blurs faces and plates, but plate colour, shape and strips stay visible — practise in «Licence plates».') },
  ],
}

const MARKINGS: Section = {
  id: 'markings', icon: '═', title: t('Дорожная разметка', 'Road markings'),
  intro: t('Цвет центральной и краевой линии — одна из самых надёжных подсказок.', 'Centre- and edge-line colour is one of the most reliable clues.'),
  entries: [
    { title: t('Жёлтая центральная линия', 'Yellow centre line'), codes: ['US', 'CA', 'MX', 'BR', 'AR', 'CL', 'CO', 'PE', 'NO', 'FI', 'KR'],
      text: t('Почти вся Америка (США, Канада, Мексика, большая часть Южной Америки), а в Европе — Норвегия и Финляндия. Также Южная Корея.', 'Almost all of the Americas (USA, Canada, Mexico, most of South America), and in Europe — Norway and Finland. Also South Korea.') },
    { title: t('Жёлтые краевые линии', 'Yellow edge lines'), codes: ['ZA', 'IE'],
      text: t('ЮАР и соседи (жёлтые линии по краю, полоса обочины). Ирландия — жёлтые линии, отделяющие обочину.', 'South Africa and neighbours (yellow edge lines with a shoulder lane). Ireland — yellow lines separating the hard shoulder.') },
    { title: t('Белая центральная линия', 'White centre line'), text: t('Большая часть Европы, Россия, Австралия, Япония, ЮВА. Внутри Европы различай по краевым линиям и столбикам.', 'Most of Europe, Russia, Australia, Japan, South-East Asia. Within Europe use edge lines and bollards.') },
    { title: t('Великобритания', 'United Kingdom'), codes: ['GB'], text: t('Двойные жёлтые линии вдоль бордюра — запрет стоянки. Белая прерывистая центральная линия.', 'Double yellow lines along the kerb mean no parking. Dashed white centre line.') },
    { title: t('Нидерланды', 'Netherlands'), codes: ['NL'], text: t('Красный асфальт велодорожек и «зубы акулы» (белые треугольники) перед уступи дорогу.', 'Red asphalt bike paths and «shark teeth» (white triangles) before give-way lines.') },
    { title: t('Япония', 'Japan'), codes: ['JP'], text: t('Центр белый; оранжевая/жёлтая линия — запрет обгона. Много надписей прямо на асфальте (止まれ).', 'White centre; an orange/yellow line means no overtaking. Lots of text painted on the road (止まれ).') },
  ],
}

const SIGNS: Section = {
  id: 'signs', icon: '⚠', title: t('Дорожные знаки', 'Road signs'),
  intro: t('Форма и цвет знаков стандартизированы по регионам.', 'Sign shapes and colours are standardised by region.'),
  entries: [
    { title: t('Знак «стоп»', 'Stop sign'), text: t('STOP — большинство стран. ALTO — Мексика и Центральная Америка. PARE — Бразилия и большая часть Южной Америки (Аргентина, Чили, Перу, Колумбия). Япония — красный перевёрнутый треугольник «止まれ».', 'STOP — most countries. ALTO — Mexico and Central America. PARE — Brazil and most of South America (Argentina, Chile, Peru, Colombia). Japan — a red inverted triangle «止まれ».') },
    { title: t('Жёлтые предупреждающие треугольники', 'Yellow warning triangles'), codes: ['SE', 'FI', 'IS', 'NO', 'PL'], text: t('В Европе треугольники обычно белые с красной каймой. Жёлтый фон — Швеция, Финляндия, Исландия, Норвегия, Польша.', 'In Europe triangles are usually white with a red border. A yellow background — Sweden, Finland, Iceland, Norway, Poland.') },
    { title: t('Жёлтые ромбы', 'Yellow diamonds'), text: t('Предупреждающие знаки-ромбы: США, Канада, Латинская Америка, Австралия, Новая Зеландия, Япония, Таиланд, Малайзия, Филиппины.', 'Diamond warning signs: USA, Canada, Latin America, Australia, New Zealand, Japan, Thailand, Malaysia, the Philippines.') },
    { title: t('Указатели магистралей', 'Motorway signs'), text: t('Синие автомагистрали, жёлтые региональные — Германия. Синие автотрассы, зелёные основные — Франция и Великобритания. Зелёные автомагистрали, синие обычные — Италия, Швейцария, Дания, Швеция.', 'Blue motorways, yellow regional roads — Germany. Blue motorways, green primary roads — France and the UK. Green motorways, blue ordinary roads — Italy, Switzerland, Denmark, Sweden.') },
    { title: t('Пешеходный переход', 'Pedestrian crossing'), text: t('Синий квадратный знак — Европа. Жёлтый ромб/пятиугольник — Америка.', 'Blue square sign — Europe. Yellow diamond/pentagon — the Americas.') },
  ],
}

const NATURE: Section = {
  id: 'nature', icon: '🌿', title: t('Природа и пейзаж', 'Nature and landscape'),
  intro: t('Природа уточняет регион, когда других подсказок нет.', 'Nature narrows the region when nothing else helps.'),
  entries: [
    { title: t('Красная почва', 'Red soil'), text: t('Бразилия, внутренняя Австралия, большая часть Африки к югу от Сахары, юг Индии, Камбоджа и Лаос.', 'Brazil, inland Australia, much of sub-Saharan Africa, southern India, Cambodia and Laos.') },
    { title: t('Эвкалипты', 'Eucalyptus'), text: t('Родина — Австралия, но плантации есть в Португалии, Испании, Бразилии, Уругвае, ЮАР, Чили. Не спеши ставить Австралию.', 'Native to Australia, but plantations exist in Portugal, Spain, Brazil, Uruguay, South Africa and Chile. Don’t rush to Australia.') },
    { title: t('Рисовые поля', 'Rice paddies'), text: t('Южная и Юго-Восточная Азия, Япония, Корея; в Европе — север Италии.', 'South and South-East Asia, Japan, Korea; in Europe — northern Italy.') },
    { title: t('Снегомерные шесты', 'Snow poles'), text: t('Высокие шесты по краям дороги показывают снежные регионы: Скандинавия, Исландия, Альпы, Япония (Хоккайдо — стрелки над дорогой), Канада.', 'Tall poles along the road mark snowy regions: Scandinavia, Iceland, the Alps, Japan (Hokkaido — arrows above the road), Canada.') },
    { title: t('Степь и пустыня', 'Steppe and desert'), text: t('Плоская степь — Казахстан, Монголия, юг России. Пустыня с пальмами — Ближний Восток и Северная Африка. Сухой кустарник с красной почвой — Австралия.', 'Flat steppe — Kazakhstan, Mongolia, southern Russia. Desert with palms — the Middle East and North Africa. Dry scrub on red soil — Australia.') },
  ],
}

function fromData(): Section[] {
  const plates: Section = {
    id: 'plates', icon: '▭', title: t('Номера', 'Licence plates'),
    intro: t('Номера размыты, но цвет фона, боковые полосы и форма видны. Это одна из самых сильных подсказок.', 'Plates are blurred, but background colour, side strips and shape remain visible. One of the strongest clues.'),
    entries: PLATE_FACTS.map(f => ({ codes: f.codes, text: f.text, draw: { kind: 'plate', spec: f.plate } as Draw })),
  }
  const bollards: Section = {
    id: 'bollards', icon: '▮', title: t('Столбики', 'Bollards'),
    intro: t('Дорожные столбики (делинеаторы) — визитная карточка стран Европы и Океании. Сначала запомни уникальные (★), потом пары-двойники. Схемы показывают самый частый тип; в стране может быть и другой.',
      'Roadside bollards (delineators) are a calling card of Europe and Oceania. Learn the unique ones (★) first, then the look-alike pairs. Drawings show the most common type; a country can have others too.'),
    entries: BOLLARDS.map(b => ({ title: b.unique ? t('★ уникальный', '★ unique') : undefined, codes: [b.code, ...(b.alike ?? [])], text: b.clue, draw: { kind: 'bollard', spec: b.spec } as Draw })),
  }
  const hydrants: Section = {
    id: 'hydrants', icon: '🧯', title: t('Гидранты', 'Hydrants'),
    intro: t('Гидранты и их таблички встречаются реже столбиков, но несколько стран узнаются сразу. Раздел пополняется.', 'Hydrants and their plates appear less often than bollards, but a few countries are instant. This section is growing.'),
    entries: HYDRANTS.map(h => ({ codes: [h.code, ...(h.alike ?? [])], text: h.clue, draw: { kind: 'hydrant', spec: h.spec } as Draw })),
  }
  const scripts: Section = {
    id: 'scripts', icon: '文', title: t('Письменность и языки', 'Scripts and languages'),
    intro: t('Буквы, которые есть только в одном языке, — готовый ответ.', 'Letters unique to one language are a ready answer.'),
    entries: SCRIPT_COUNTRIES.map(s => ({ codes: [s.c], text: s.clue })),
  }
  const endings: Section = {
    id: 'endings', icon: '-ów', title: t('Окончания названий', 'Place-name endings'),
    intro: t('Типичные окончания городов и сёл на указателях.', 'Typical town and village endings on signs.'),
    entries: ENDING_COUNTRIES.map(e => ({ codes: [e.c], text: e.rule, title: t(e.names.slice(0, 3).join(', '), e.names.slice(0, 3).join(', ')) })),
  }
  const tld = (c: string) => c === 'GB' ? '.uk' : '.' + c.toLowerCase()
  const domains: Section = {
    id: 'domains', icon: '@', title: t('Домены на вывесках', 'Domains on signs'),
    intro: t('Адреса сайтов на рекламе, грузовиках и вывесках выдают страну. Для Великобритании — .uk, не .gb.', 'Website addresses on ads, trucks and shopfronts reveal the country. For the UK it is .uk, not .gb.'),
    entries: [{ text: t(Object.keys(COUNTRIES).map(c => `${tld(c)} — ${COUNTRIES[c][0]}`).join(' · '), Object.keys(COUNTRIES).map(c => `${tld(c)} — ${COUNTRIES[c][1]}`).join(' · ')) }],
  }
  return [plates, bollards, hydrants, scripts, endings, domains]
}

const SOURCES: Section = {
  id: 'sources', icon: 'ℹ', title: t('Об энциклопедии', 'About this encyclopedia'),
  intro: t('Текст написан для Bollard по открытым материалам сообщества GeoGuessr (MetaSpotter, GeoCoach, Geometas и др.). Все схемы нарисованы приложением.',
    'Written for Bollard from open GeoGuessr community material (MetaSpotter, GeoCoach, Geometas and others). All drawings are made by the app.'),
  entries: [
    { text: t('Мета меняется: Google переснимает страны, появляются новые машины и столбики. Если подсказка расходится с тем, что ты видишь, верь глазам.', 'Meta changes: Google re-drives countries, new cars and bollards appear. If a hint disagrees with what you see, trust your eyes.') },
  ],
}

export const SECTIONS: Section[] = [STRATEGY, DRIVING, SUN, CAR, ...fromData(), MARKINGS, SIGNS, NATURE, SOURCES]

/** Everything known about one country, gathered from all sections. */
export function countryDossier(code: string): { section: Section; entry: Entry }[] {
  const out: { section: Section; entry: Entry }[] = []
  for (const s of SECTIONS) for (const e of s.entries) if (e.codes?.includes(code)) out.push({ section: s, entry: e })
  return out
}
