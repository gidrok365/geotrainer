import { useMemo, useState } from 'preact/hooks'
import type { Lang } from './store'
import { getState } from './store'
import { tr } from './types'
import { SECTIONS, countryDossier } from './encyclopedia'
import type { Draw, Entry } from './encyclopedia'
import { COUNTRIES, countryName, flag } from './countries'
import { BollardDrawing, HydrantDrawing, CarDrawing } from './drawings'
import { Plate } from './visuals'

export type EncRoute = { name: 'enc' } | { name: 'encSection'; id: string } | { name: 'encCountry'; code: string }

function DrawView({ d }: { d: Draw }) {
  if (d.kind === 'bollard') return <div class="enc-draw"><BollardDrawing s={d.spec} size="small" /></div>
  if (d.kind === 'hydrant') return <div class="enc-draw"><HydrantDrawing s={d.spec} size="small" /></div>
  if (d.kind === 'car') return <div class="enc-draw"><CarDrawing d={d.detail} /></div>
  return <div class="enc-draw plate-only"><Plate p={d.spec} /></div>
}

function EntryView({ e, lang, go }: { e: Entry; lang: Lang; go: (r: EncRoute) => void }) {
  return (
    <article class="enc-entry">
      {e.draw && <DrawView d={e.draw} />}
      <div class="enc-body">
        {e.title && <h3>{tr(e.title, lang)}</h3>}
        {e.codes && <div class="enc-codes">{e.codes.filter(c => COUNTRIES[c]).map(c =>
          <button key={c} class="chip" onClick={() => go({ name: 'encCountry', code: c })}>{flag(c)} {countryName(c, lang)}</button>)}</div>}
        <p>{tr(e.text, lang)}</p>
      </div>
    </article>
  )
}

function Hdr({ title }: { title: string }) {
  return (
    <header class="hdr">
      <button class="icon-btn" onClick={() => history.back()} aria-label="back">‹</button>
      <h1>{title}</h1>
    </header>
  )
}

export function Encyclopedia({ go }: { go: (r: EncRoute) => void }) {
  const lang = getState().lang
  const [q, setQ] = useState('')
  const countries = useMemo(() => Object.keys(COUNTRIES)
    .map(c => ({ c, n: countryName(c, lang), k: countryDossier(c).length }))
    .filter(x => x.k > 0)
    .sort((a, b) => a.n.localeCompare(b.n, lang)), [lang])
  const hits = q.trim().length < 2 ? [] : SECTIONS.flatMap(s => s.entries
    .filter(e => [e.title ? tr(e.title, lang) : '', tr(e.text, lang), ...(e.codes ?? []).map(c => countryName(c, lang))].join(' ').toLowerCase().includes(q.trim().toLowerCase()))
    .map(e => ({ s, e }))).slice(0, 30)
  return (
    <main>
      <Hdr title={lang === 'ru' ? 'Энциклопедия' : 'Encyclopedia'} />
      <p class="lead">{lang === 'ru'
        ? 'Всё, что помогает узнать страну в GeoGuessr: по разделам и по странам. Схемы нарисованы приложением.'
        : 'Everything that helps you recognise a country in GeoGuessr, by topic and by country. Drawings are made by the app.'}</p>
      <input class="search" type="search" value={q} onInput={e => setQ((e.target as HTMLInputElement).value)}
        placeholder={lang === 'ru' ? 'Поиск: «жёлтый», «Польша», «шноркель»…' : 'Search: «yellow», «Poland», «snorkel»…'} />
      {hits.length > 0 && <div class="enc-list">{hits.map(({ s, e }, i) => (
        <div key={i}><div class="enc-from">{s.icon} {tr(s.title, lang)}</div><EntryView e={e} lang={lang} go={go} /></div>))}</div>}
      {!hits.length && <>
        <div class="enc-grid">
          {SECTIONS.map(s => (
            <button key={s.id} class="enc-card" onClick={() => go({ name: 'encSection', id: s.id })}>
              <span class="enc-icon">{s.icon}</span>
              <span class="enc-title">{tr(s.title, lang)}</span>
              <span class="enc-count">{s.entries.length}</span>
            </button>
          ))}
        </div>
        <h2 class="enc-h2">{lang === 'ru' ? 'Страны A–Я' : 'Countries A–Z'}</h2>
        <div class="enc-countries">
          {countries.map(x => (
            <button key={x.c} class="chip big" onClick={() => go({ name: 'encCountry', code: x.c })}>{flag(x.c)} {x.n} <b>{x.k}</b></button>
          ))}
        </div>
      </>}
    </main>
  )
}

export function EncSection({ id, go }: { id: string; go: (r: EncRoute) => void }) {
  const lang = getState().lang
  const s = SECTIONS.find(x => x.id === id)!
  return (
    <main>
      <Hdr title={`${s.icon} ${tr(s.title, lang)}`} />
      <p class="lead">{tr(s.intro, lang)}</p>
      <div class="enc-list">{s.entries.map((e, i) => <EntryView key={i} e={e} lang={lang} go={go} />)}</div>
    </main>
  )
}

export function EncCountry({ code, go }: { code: string; go: (r: EncRoute) => void }) {
  const lang = getState().lang
  const items = countryDossier(code)
  return (
    <main>
      <Hdr title={`${flag(code)} ${countryName(code, lang)}`} />
      <div class="enc-list">{items.map(({ section, entry }, i) => (
        <div key={i}><div class="enc-from">{section.icon} {tr(section.title, lang)}</div><EntryView e={{ ...entry, codes: undefined }} lang={lang} go={go} /></div>
      ))}</div>
    </main>
  )
}
