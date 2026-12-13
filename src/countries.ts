// Country code -> [ru, en]
export const COUNTRIES: Record<string, [string, string]> = {
  AL: ['Албания', 'Albania'], AM: ['Армения', 'Armenia'], AR: ['Аргентина', 'Argentina'],
  AT: ['Австрия', 'Austria'], AU: ['Австралия', 'Australia'], BD: ['Бангладеш', 'Bangladesh'],
  BE: ['Бельгия', 'Belgium'], BG: ['Болгария', 'Bulgaria'], BR: ['Бразилия', 'Brazil'],
  BT: ['Бутан', 'Bhutan'], BY: ['Беларусь', 'Belarus'], CA: ['Канада', 'Canada'],
  CH: ['Швейцария', 'Switzerland'], CL: ['Чили', 'Chile'], CN: ['Китай', 'China'],
  CO: ['Колумбия', 'Colombia'], CY: ['Кипр', 'Cyprus'], CZ: ['Чехия', 'Czechia'],
  DE: ['Германия', 'Germany'], DK: ['Дания', 'Denmark'], EC: ['Эквадор', 'Ecuador'],
  EE: ['Эстония', 'Estonia'], ES: ['Испания', 'Spain'], ET: ['Эфиопия', 'Ethiopia'],
  FI: ['Финляндия', 'Finland'], FR: ['Франция', 'France'], GB: ['Великобритания', 'United Kingdom'],
  GE: ['Грузия', 'Georgia'], GR: ['Греция', 'Greece'], HK: ['Гонконг', 'Hong Kong'],
  HR: ['Хорватия', 'Croatia'], HU: ['Венгрия', 'Hungary'], ID: ['Индонезия', 'Indonesia'],
  IE: ['Ирландия', 'Ireland'], IL: ['Израиль', 'Israel'], IN: ['Индия', 'India'],
  IS: ['Исландия', 'Iceland'], IT: ['Италия', 'Italy'], JO: ['Иордания', 'Jordan'],
  JP: ['Япония', 'Japan'], KE: ['Кения', 'Kenya'], KG: ['Кыргызстан', 'Kyrgyzstan'],
  KH: ['Камбоджа', 'Cambodia'], KR: ['Южная Корея', 'South Korea'], KZ: ['Казахстан', 'Kazakhstan'],
  LA: ['Лаос', 'Laos'], LK: ['Шри-Ланка', 'Sri Lanka'], LT: ['Литва', 'Lithuania'],
  LU: ['Люксембург', 'Luxembourg'], LV: ['Латвия', 'Latvia'], MK: ['Северная Македония', 'North Macedonia'],
  MN: ['Монголия', 'Mongolia'], MT: ['Мальта', 'Malta'], MX: ['Мексика', 'Mexico'],
  MY: ['Малайзия', 'Malaysia'], NL: ['Нидерланды', 'Netherlands'], NO: ['Норвегия', 'Norway'],
  NZ: ['Новая Зеландия', 'New Zealand'], PE: ['Перу', 'Peru'], PH: ['Филиппины', 'Philippines'],
  PL: ['Польша', 'Poland'], PT: ['Португалия', 'Portugal'], RO: ['Румыния', 'Romania'],
  RS: ['Сербия', 'Serbia'], RU: ['Россия', 'Russia'], SE: ['Швеция', 'Sweden'],
  SI: ['Словения', 'Slovenia'], SK: ['Словакия', 'Slovakia'], TH: ['Таиланд', 'Thailand'],
  TN: ['Тунис', 'Tunisia'], TR: ['Турция', 'Turkey'], TW: ['Тайвань', 'Taiwan'],
  UA: ['Украина', 'Ukraine'], US: ['США', 'United States'], UY: ['Уругвай', 'Uruguay'],
  VN: ['Вьетнам', 'Vietnam'], ZA: ['ЮАР', 'South Africa'],
  NG: ['Нигерия', 'Nigeria'], GH: ['Гана', 'Ghana'], SN: ['Сенегал', 'Senegal'],
}

export function flag(code: string): string {
  return String.fromCodePoint(...[...code.toUpperCase()].map(c => 0x1f1a5 + c.charCodeAt(0)))
}

export function countryName(code: string, lang: 'ru' | 'en'): string {
  const c = COUNTRIES[code]
  return c ? (lang === 'ru' ? c[0] : c[1]) : code
}
