import type { T } from './types'

export interface PlateSpec {
  bg: string; fg: string
  left?: { bg: string; fg: string; text: string }   // EU-style strip
  right?: { bg: string; fg: string; text: string }
  top?: { bg: string; fg: string; text: string }    // Mercosur band
  border?: string
  text: string
  small?: boolean
}
export interface PlateFact { codes: string[]; plate: PlateSpec; text: T }

const EU = '#1f45b5'

export const PLATE_FACTS: PlateFact[] = [
  { codes: ['NL'], plate: { bg: '#f7c600', fg: '#111', left: { bg: EU, fg: '#fff', text: 'NL' }, text: 'GB-123-X' },
    text: { ru: 'Жёлтые спереди и сзади + синяя полоса ЕС. Даже размытый номер виден по цвету.', en: 'Yellow front and rear + blue EU strip. Visible by colour even when blurred.' } },
  { codes: ['LU'], plate: { bg: '#f7c600', fg: '#111', left: { bg: EU, fg: '#fff', text: 'L' }, text: 'AB 1234' },
    text: { ru: 'Тоже жёлтые с обеих сторон — отличай от Нидерландов по пейзажу и языку.', en: 'Also yellow on both ends — tell apart from the Netherlands by landscape and language.' } },
  { codes: ['GB'], plate: { bg: '#f7c600', fg: '#111', text: 'AB12 CDE' },
    text: { ru: 'Спереди белый, сзади жёлтый. Левостороннее движение.', en: 'White at the front, yellow at the rear. Left-hand traffic.' } },
  { codes: ['CY'], plate: { bg: '#f7c600', fg: '#111', left: { bg: EU, fg: '#fff', text: 'CY' }, text: 'ABC 123' },
    text: { ru: 'Как в Британии: сзади жёлтый, но с полосой ЕС. Левостороннее движение.', en: 'Like the UK: yellow at the rear, but with an EU strip. Left-hand traffic.' } },
  { codes: ['IL'], plate: { bg: '#f7c600', fg: '#111', left: { bg: EU, fg: '#fff', text: 'IL' }, text: '12-345-67' },
    text: { ru: 'Жёлтые длинные номера с синей полосой слева.', en: 'Long yellow plates with a blue strip on the left.' } },
  { codes: ['CO'], plate: { bg: '#f7c600', fg: '#111', border: '#111', text: 'ABC 123' },
    text: { ru: 'Легковые машины с жёлтыми номерами и чёрной рамкой.', en: 'Passenger cars carry yellow plates with a black border.' } },
  { codes: ['KE'], plate: { bg: '#f7c600', fg: '#111', text: 'KDA 123A' },
    text: { ru: 'Спереди белый, сзади жёлтый, левостороннее движение.', en: 'White at the front, yellow at the rear, left-hand traffic.' } },
  { codes: ['FR'], plate: { bg: '#fff', fg: '#111', left: { bg: EU, fg: '#fff', text: 'F' }, right: { bg: EU, fg: '#fff', text: '75' }, text: 'AB-123-CD' },
    text: { ru: 'Синие полосы с ОБЕИХ сторон: справа номер департамента.', en: 'Blue strips on BOTH sides: department number on the right.' } },
  { codes: ['IT'], plate: { bg: '#fff', fg: '#111', left: { bg: EU, fg: '#fff', text: 'I' }, right: { bg: EU, fg: '#fff', text: 'RM' }, text: 'AB 123CD' },
    text: { ru: 'Тоже две синие полосы, как во Франции.', en: 'Also two blue strips, like France.' } },
  { codes: ['PT'], plate: { bg: '#fff', fg: '#111', left: { bg: EU, fg: '#fff', text: 'P' }, right: { bg: '#f7c600', fg: '#111', text: '05' }, text: '12-AB-34' },
    text: { ru: 'Синяя полоса слева и ЖЁЛТАЯ справа (номера 1998–2020).', en: 'Blue strip on the left and a YELLOW one on the right (1998–2020 plates).' } },
  { codes: ['RU'], plate: { bg: '#fff', fg: '#111', right: { bg: '#fff', fg: '#111', text: '77 RUS' }, border: '#111', text: 'А123ВС' },
    text: { ru: 'Белые без синей полосы, справа код региона и флажок.', en: 'White with no blue strip, region code and a small flag on the right.' } },
  { codes: ['UA'], plate: { bg: '#fff', fg: '#111', left: { bg: '#0057b7', fg: '#ffd700', text: 'UA' }, text: 'AA 1234 BB' },
    text: { ru: 'Синяя полоса с флагом и «UA» слева.', en: 'Blue strip with a flag and «UA» on the left.' } },
  { codes: ['DK'], plate: { bg: '#fff', fg: '#111', border: '#c8102e', left: { bg: EU, fg: '#fff', text: 'DK' }, text: 'AB 12 345' },
    text: { ru: 'Белые с КРАСНОЙ рамкой.', en: 'White with a RED border.' } },
  { codes: ['NO'], plate: { bg: '#fff', fg: '#111', left: { bg: EU, fg: '#fff', text: 'N' }, text: 'AB 12345' },
    text: { ru: 'Полоса как у ЕС, но с норвежским флагом и «N».', en: 'EU-style strip but with the Norwegian flag and «N».' } },
  { codes: ['TR'], plate: { bg: '#fff', fg: '#111', left: { bg: EU, fg: '#fff', text: 'TR' }, text: '34 ABC 123' },
    text: { ru: 'Синяя полоса «TR», впереди двузначный код провинции (34 = Стамбул).', en: 'Blue «TR» strip, two-digit province code first (34 = Istanbul).' } },
  { codes: ['BR', 'AR', 'UY'], plate: { bg: '#fff', fg: '#111', top: { bg: '#1f45b5', fg: '#fff', text: 'MERCOSUR' }, text: 'ABC1D23' },
    text: { ru: 'Меркосур: белые с синей полосой СВЕРХУ.', en: 'Mercosur: white with a blue band on TOP.' } },
  { codes: ['JP'], plate: { bg: '#f7c600', fg: '#111', small: true, text: '12-34' },
    text: { ru: 'Маленькие почти квадратные. Жёлтые = кей-кары, белые с зелёным = обычные.', en: 'Small, almost square. Yellow = kei cars, white with green = regular.' } },
  { codes: ['MY', 'ID'], plate: { bg: '#111', fg: '#fff', text: 'WXY 1234' },
    text: { ru: 'Чёрные номера с белыми буквами (в Индонезии с 2022 переходят на белые).', en: 'Black plates with white letters (Indonesia is moving to white since 2022).' } },
  { codes: ['US'], plate: { bg: '#fff', fg: '#1a2c6b', text: '7ABC123' },
    text: { ru: 'Дизайн свой у каждого штата; во многих штатах нет переднего номера.', en: 'Design varies by state; many states have no front plate.' } },
]

export const DRIVE_LEFT: T = {
  ru: 'Левостороннее движение в GeoGuessr: Великобритания, Ирландия, Мальта, Кипр, Япония, Индия, Шри-Ланка, Бангладеш, Таиланд, Малайзия, Индонезия, Сингапур, Австралия, Новая Зеландия, ЮАР, Кения, Уганда, Ботсвана и др.',
  en: 'Left-hand traffic in GeoGuessr: UK, Ireland, Malta, Cyprus, Japan, India, Sri Lanka, Bangladesh, Thailand, Malaysia, Indonesia, Singapore, Australia, New Zealand, South Africa, Kenya, Uganda, Botswana and more.',
}
