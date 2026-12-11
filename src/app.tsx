import { useEffect, useMemo, useState } from 'preact/hooks'
import type { Mode, Question, T } from './types'
import { tr } from './types'
import {
  getState, setState, subscribe, recordAnswer, recordResult, isUnlocked,
  FREE_LEVELS, PASS_SCORE, QUESTIONS_PER_LEVEL, starsFor,
} from './store'
import { countryName, flag } from './countries'
import { scriptsMode } from './modes/scripts'
import { endingsMode } from './modes/endings'
import { sunMode } from './modes/sun'
import { photosMode, loadPhotoDb, levelAvailable, preload } from './modes/photos'
import { VisualView, Plate } from './visuals'
import { PLATE_FACTS, DRIVE_LEFT } from './facts'

const MODES: Mode[] = [scriptsMode, endingsMode, sunMode, photosMode]

type Route =
  | { name: 'home' }
  | { name: 'mode'; mode: string }
  | { name: 'quiz'; mode: string; level: number; review?: boolean; n?: number }
  | { name: 'facts' }
  | { name: 'settings' }

const S = {
  play: { ru: 'Играть', en: 'Play' },
  levels: { ru: 'Уровни', en: 'Levels' },
  level: { ru: 'Уровень', en: 'Level' },
  locked: { ru: 'Пройди предыдущий уровень на 7/10', en: 'Score 7/10 on the previous level' },
  premium: { ru: 'Премиум', en: 'Premium' },
  cheat: { ru: 'Шпаргалка', en: 'Cheat sheet' },
  next: { ru: 'Дальше', en: 'Next' },
  correct: { ru: 'Верно!', en: 'Correct!' },
  wrong: { ru: 'Неверно', en: 'Wrong' },
  answer: { ru: 'Ответ', en: 'Answer' },
  again: { ru: 'Ещё раз', en: 'Try again' },
  nextLevel: { ru: 'Следующий уровень', en: 'Next level' },
  toLevels: { ru: 'К уровням', en: 'Back to levels' },
  review: { ru: 'Работа над ошибками', en: 'Review mistakes' },
  facts: { ru: 'Факты: номера и движение', en: 'Facts: plates & traffic' },
  settings: { ru: 'Настройки', en: 'Settings' },
  loading: { ru: 'Загрузка…', en: 'Loading…' },
  noPhotos: {
    ru: 'Фото для этого уровня ещё не загружены на сервер. Владельцу: запусти tools/fetch_mapillary.py на VPS.',
    en: 'Photos for this level are not on the server yet. Owner: run tools/fetch_mapillary.py on the VPS.',
  },
  unlockTest: { ru: 'Открыть премиум (тест, бесплатно)', en: 'Unlock premium (test, free)' },
  close: { ru: 'Закрыть', en: 'Close' },
}

const PREMIUM_FEATURES: T[] = [
  { ru: 'Уровни 4–5 во всех режимах', en: 'Levels 4–5 in every mode' },
  { ru: 'Работа над ошибками: повтор только того, что ты путаешь', en: 'Mistake review: drill only what you get wrong' },
  { ru: 'Шпаргалки к сложным уровням', en: 'Cheat sheets for hard levels' },
  { ru: 'Новые паки фото и стран', en: 'New photo and country packs' },
]

function useStore() {
  const [, force] = useState(0)
  useEffect(() => subscribe(() => force(x => x + 1)), [])
  return getState()
}

function useRoute(): [Route, (r: Route) => void] {
  const [route, setRoute] = useState<Route>({ name: 'home' })
  const current = route
  useEffect(() => {
    const onPop = (e: PopStateEvent) => setRoute((e.state as Route) ?? { name: 'home' })
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])
  const go = (r: Route) => {
    if (r.name === 'quiz') r = { ...r, n: Date.now() }
    // leaving a quiz replaces it, so Back never re-enters a finished quiz
    if (r.name === 'home' || current.name === 'quiz') history.replaceState(r, '')
    else history.pushState(r, '')
    setRoute(r); window.scrollTo(0, 0)
  }
  return [route, go]
}

export function App() {
  const st = useStore()
  const [route, go] = useRoute()
  const [paywall, setPaywall] = useState(false)
  const lang = st.lang
  useEffect(() => { document.documentElement.lang = lang }, [lang])

  let body
  if (route.name === 'home') body = <Home go={go} />
  else if (route.name === 'mode') body = <ModeScreen mode={MODES.find(m => m.id === route.mode)!} go={go} openPaywall={() => setPaywall(true)} />
  else if (route.name === 'quiz') body = <Quiz key={`${route.mode}:${route.level}:${route.n}`} mode={MODES.find(m => m.id === route.mode)!} level={route.level} review={!!route.review} go={go} />
  else if (route.name === 'facts') body = <Facts go={go} />
  else body = <Settings go={go} />

  return (
    <div class="app">
      {body}
      {paywall && <Paywall onClose={() => setPaywall(false)} />}
    </div>
  )
}

function Header({ title, back }: { title: string; back?: () => void }) {
  return (
    <header class="hdr">
      {back ? <button class="icon-btn" onClick={back} aria-label="back">‹</button> : <span class="logo">◎</span>}
      <h1>{title}</h1>
    </header>
  )
}

function Home({ go }: { go: (r: Route) => void }) {
  const st = getState()
  const lang = st.lang
  const acc = st.answered ? Math.round((st.correct / st.answered) * 100) : 0
  return (
    <main>
      <header class="hero">
        <div class="hero-top">
          <div>
            <div class="brand">Bollard</div>
            <div class="tag">{lang === 'ru' ? 'Geo Clue Trainer · тренировка для GeoGuessr' : 'Geo Clue Trainer for GeoGuessr'}</div>
          </div>
          <button class="lang" onClick={() => setState({ lang: lang === 'ru' ? 'en' : 'ru' })}>{lang === 'ru' ? 'EN' : 'RU'}</button>
        </div>
        <div class="stats">
          <div><b>{st.answered}</b><span>{lang === 'ru' ? 'ответов' : 'answers'}</span></div>
          <div><b>{acc}%</b><span>{lang === 'ru' ? 'точность' : 'accuracy'}</span></div>
          <div><b>{Object.values(st.results).reduce((a, r) => a + r.stars, 0)}</b><span>★</span></div>
        </div>
      </header>
      <section class="modes">
        {MODES.map(m => {
          const done = m.levels.filter((_, i) => (st.results[`${m.id}:${i}`]?.best ?? 0) >= PASS_SCORE).length
          return (
            <button class="mode-card" key={m.id} onClick={() => go({ name: 'mode', mode: m.id })}>
              <div class="mode-icon">{m.icon}</div>
              <div class="mode-text">
                <div class="mode-title">{tr(m.title, lang)}</div>
                <div class="mode-desc">{tr(m.desc, lang)}</div>
                <div class="bar"><i style={{ width: `${(done / m.levels.length) * 100}%` }} /></div>
              </div>
            </button>
          )
        })}
      </section>
      <section class="links">
        <button class="link-card" onClick={() => go({ name: 'facts' })}>🚗 {tr(S.facts, lang)}</button>
        <button class="link-card" onClick={() => go({ name: 'settings' })}>⚙ {tr(S.settings, lang)}{st.premium ? ' · ★' : ''}</button>
      </section>
    </main>
  )
}

function ModeScreen({ mode, go, openPaywall }: { mode: Mode; go: (r: Route) => void; openPaywall: () => void }) {
  const st = useStore()
  const lang = st.lang
  const [cheat, setCheat] = useState<number | null>(null)
  const [photoReady, setPhotoReady] = useState(mode.id !== 'photos')
  useEffect(() => { if (mode.id === 'photos') loadPhotoDb().then(() => setPhotoReady(true)) }, [mode.id])
  const mistakes = st.mistakes[mode.id]?.length ?? 0

  return (
    <main>
      <Header title={tr(mode.title, lang)} back={() => history.back()} />
      <p class="lead">{tr(mode.desc, lang)}</p>
      <div class="levels">
        {mode.levels.map((lv, i) => {
          const u = isUnlocked(mode.id, i)
          const res = st.results[`${mode.id}:${i}`]
          const noPhotos = mode.id === 'photos' && photoReady && levelAvailable(i).length < 4
          return (
            <div class={'level' + (u.open ? '' : ' locked')} key={i}>
              <button class="level-main" onClick={() => {
                if (!u.open) { if (u.reason === 'premium') openPaywall(); return }
                go({ name: 'quiz', mode: mode.id, level: i })
              }}>
                <div class="lnum">{u.open ? i + 1 : u.reason === 'premium' ? '★' : '🔒'}</div>
                <div class="ltext">
                  <div class="ltitle">{tr(lv.title, lang)}</div>
                  <div class="ldesc">
                    {!u.open ? (u.reason === 'premium' ? tr(S.premium, lang) : tr(S.locked, lang))
                      : noPhotos ? (lang === 'ru' ? 'нет фото на сервере' : 'no photos on server')
                        : tr(lv.desc, lang)}
                  </div>
                </div>
                <div class="lstars">{'★'.repeat(res?.stars ?? 0)}<span>{'★'.repeat(3 - (res?.stars ?? 0))}</span></div>
              </button>
              <button class="cheat-btn" onClick={() => {
                if (i >= FREE_LEVELS && !st.premium) { openPaywall(); return }
                setCheat(i)
              }}>{tr(S.cheat, lang)}</button>
            </div>
          )
        })}
      </div>
      <button class={'review-btn' + (st.premium ? '' : ' locked')} disabled={st.premium && mistakes === 0}
        onClick={() => { if (!st.premium) { openPaywall(); return } go({ name: 'quiz', mode: mode.id, level: -1, review: true }) }}>
        {st.premium ? '' : '★ '}{tr(S.review, lang)} ({mistakes})
      </button>
      {cheat !== null && <Cheat mode={mode} level={cheat} onClose={() => setCheat(null)} />}
    </main>
  )
}

function Cheat({ mode, level, onClose }: { mode: Mode; level: number; onClose: () => void }) {
  const lang = getState().lang
  const items = useMemo(() => mode.cheatsheet(level), [mode, level])
  return (
    <div class="sheet-bg" onClick={onClose}>
      <div class="sheet" onClick={e => e.stopPropagation()}>
        <div class="sheet-hdr"><b>{tr(S.cheat, lang)}: {tr(mode.levels[level].title, lang)}</b><button class="icon-btn" onClick={onClose}>✕</button></div>
        <div class="cheat-list">
          {items.map((it, i) => (
            <div class="cheat-item" key={i}>
              <div class="cheat-label">{it.code ? `${flag(it.code)} ${countryName(it.code, lang)}` : it.label ? tr(it.label, lang) : ''}</div>
              <div class="cheat-text">{tr(it.text, lang)}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function Quiz({ mode, level, review, go }: { mode: Mode; level: number; review: boolean; go: (r: Route) => void }) {
  const lang = getState().lang
  const [qs, setQs] = useState<Question[] | null>(null)
  const [idx, setIdx] = useState(0)
  const [chosen, setChosen] = useState<string | null>(null)
  const [score, setScore] = useState(0)
  const [done, setDone] = useState(false)

  useEffect(() => {
    const p = review
      ? mode.fromKeys((getState().mistakes[mode.id] ?? []).slice(-QUESTIONS_PER_LEVEL))
      : mode.generate(level, QUESTIONS_PER_LEVEL)
    p.then(setQs).catch(() => setQs([]))
  }, [])

  useEffect(() => { // preload upcoming photos
    if (!qs) return
    for (const q of qs.slice(idx + 1, idx + 3)) if (q.visual.type === 'photo') preload(q.visual.src)
  }, [qs, idx])

  if (!qs) return <main><Header title={tr(mode.title, lang)} back={() => history.back()} /><div class="center">{tr(S.loading, lang)}</div></main>
  if (!qs.length) return (
    <main><Header title={tr(mode.title, lang)} back={() => history.back()} />
      <div class="empty">{mode.id === 'photos' ? tr(S.noPhotos, lang) : '—'}</div></main>
  )

  const total = qs.length
  if (done) {
    const stars = starsFor(Math.round((score / total) * 10))
    const passed = score >= Math.ceil(total * 0.7)
    const nextOpen = !review && level + 1 < mode.levels.length && isUnlocked(mode.id, level + 1).open
    return (
      <main>
        <Header title={tr(mode.title, lang)} back={() => history.back()} />
        <div class="result">
          <div class="result-score">{score}<span>/{total}</span></div>
          <div class="result-stars">{'★'.repeat(stars)}<span>{'★'.repeat(3 - stars)}</span></div>
          <p>{review ? (lang === 'ru' ? 'Повторение завершено' : 'Review complete')
            : passed ? (lang === 'ru' ? 'Уровень пройден!' : 'Level passed!')
              : (lang === 'ru' ? `Нужно ${PASS_SCORE}/10, чтобы открыть следующий уровень` : `You need ${PASS_SCORE}/10 to unlock the next level`)}</p>
          <div class="result-actions">
            {nextOpen && <button class="btn primary" onClick={() => go({ name: 'quiz', mode: mode.id, level: level + 1 })}>{tr(S.nextLevel, lang)}</button>}
            <button class={'btn' + (nextOpen ? '' : ' primary')} onClick={() => go({ name: 'quiz', mode: mode.id, level, review })}>{tr(S.again, lang)}</button>
            <button class="btn ghost" onClick={() => history.back()}>{tr(S.toLevels, lang)}</button>
          </div>
        </div>
      </main>
    )
  }

  const q = qs[idx]
  const answered = chosen !== null
  const ok = chosen === q.answer
  const label = (id: string) => q.labels ? tr(q.labels[id], lang) : countryName(id, lang)
  const isCountry = !q.labels

  const choose = (id: string) => {
    if (answered) return
    setChosen(id)
    const good = id === q.answer
    if (good) setScore(s => s + 1)
    else try { navigator.vibrate?.(60) } catch { /* ignore */ }
    recordAnswer(mode.id, q.key, good)
  }
  const next = () => {
    if (idx + 1 >= total) {
      const finalScore = score
      if (!review) recordResult(mode.id, level, Math.round((finalScore / total) * 10))
      setDone(true)
    } else { setIdx(idx + 1); setChosen(null) }
  }

  return (
    <main class="quiz">
      <Header title={review ? tr(S.review, lang) : `${tr(S.level, lang)} ${level + 1} · ${tr(mode.levels[level].title, lang)}`} back={() => history.back()} />
      <div class="progress"><i style={{ width: `${((idx + (answered ? 1 : 0)) / total) * 100}%` }} /><span>{idx + 1}/{total}</span></div>
      <div class="prompt">{tr(q.prompt, lang)}</div>
      <VisualView v={q.visual} lang={lang} />
      <div class={'options' + (q.options.length === 2 ? ' two' : '')}>
        {q.options.map(id => {
          let cls = 'opt'
          if (answered) cls += id === q.answer ? ' good' : id === chosen ? ' bad' : ' dim'
          return (
            <button key={id} class={cls} onClick={() => choose(id)}>
              {isCountry && <span class="flag">{flag(id)}</span>}<span>{label(id)}</span>
            </button>
          )
        })}
      </div>
      {answered && (
        <div class={'explain ' + (ok ? 'ok' : 'no')}>
          <div class="explain-head">{ok ? `✓ ${tr(S.correct, lang)}` : `✗ ${tr(S.wrong, lang)} · ${tr(S.answer, lang)}: ${isCountry ? flag(q.answer) + ' ' : ''}${label(q.answer)}`}</div>
          <div>{tr(q.explain, lang)}</div>
          <button class="btn primary wide" onClick={next}>{tr(S.next, lang)}</button>
        </div>
      )}
    </main>
  )
}

function Facts({ go: _go }: { go: (r: Route) => void }) {
  const lang = getState().lang
  return (
    <main>
      <Header title={tr(S.facts, lang)} back={() => history.back()} />
      <p class="lead">{lang === 'ru'
        ? 'В GeoGuessr номера размыты, но цвет и форма видны. Запомни, без викторины.'
        : 'Plates are blurred in GeoGuessr, but colour and shape remain visible. Just remember these.'}</p>
      <div class="facts">
        {PLATE_FACTS.map((f, i) => (
          <div class="fact" key={i}>
            <Plate p={f.plate} />
            <div class="fact-body">
              <div class="fact-c">{f.codes.map(c => `${flag(c)} ${countryName(c, lang)}`).join(' · ')}</div>
              <div class="fact-t">{tr(f.text, lang)}</div>
            </div>
          </div>
        ))}
        <div class="fact"><div class="fact-body"><div class="fact-c">⇆ {lang === 'ru' ? 'Левостороннее движение' : 'Left-hand traffic'}</div><div class="fact-t">{tr(DRIVE_LEFT, lang)}</div></div></div>
      </div>
    </main>
  )
}

function Settings({ go: _go }: { go: (r: Route) => void }) {
  const st = useStore()
  const lang = st.lang
  return (
    <main>
      <Header title={tr(S.settings, lang)} back={() => history.back()} />
      <div class="settings">
        <div class="row"><span>{lang === 'ru' ? 'Язык' : 'Language'}</span>
          <div class="seg">
            <button class={lang === 'ru' ? 'on' : ''} onClick={() => setState({ lang: 'ru' })}>Русский</button>
            <button class={lang === 'en' ? 'on' : ''} onClick={() => setState({ lang: 'en' })}>English</button>
          </div>
        </div>
        <div class="row"><span>{tr(S.premium, lang)}</span>
          {st.premium
            ? <button class="btn ghost" onClick={() => setState({ premium: false })}>{lang === 'ru' ? 'Активен · выключить' : 'Active · turn off'}</button>
            : <button class="btn primary" onClick={() => setState({ premium: true })}>{tr(S.unlockTest, lang)}</button>}
        </div>
        <div class="row"><span>{lang === 'ru' ? 'Прогресс' : 'Progress'}</span>
          <button class="btn ghost" onClick={() => {
            if (confirm(lang === 'ru' ? 'Сбросить весь прогресс?' : 'Reset all progress?'))
              setState({ results: {}, mistakes: {}, answered: 0, correct: 0 })
          }}>{lang === 'ru' ? 'Сбросить' : 'Reset'}</button>
        </div>
        <p class="about">{lang === 'ru'
          ? 'Тестовая версия. Фото улиц: Mapillary, лицензия CC BY-SA 4.0, автор указан на каждом фото. Вывески и схемы нарисованы приложением. Разработчик: Gidrok Apps.'
          : 'Test build. Street photos: Mapillary, CC BY-SA 4.0, author credited on each photo. Signs and diagrams are drawn by the app. Developer: Gidrok Apps.'}</p>
      </div>
    </main>
  )
}

function Paywall({ onClose }: { onClose: () => void }) {
  const lang = getState().lang
  return (
    <div class="sheet-bg" onClick={onClose}>
      <div class="sheet paywall" onClick={e => e.stopPropagation()}>
        <div class="pw-star">★</div>
        <h2>Bollard {tr(S.premium, lang)}</h2>
        <ul>{PREMIUM_FEATURES.map((f, i) => <li key={i}>{tr(f, lang)}</li>)}</ul>
        <button class="btn primary wide" onClick={() => { setState({ premium: true }); onClose() }}>{tr(S.unlockTest, lang)}</button>
        <button class="btn ghost wide" onClick={onClose}>{tr(S.close, lang)}</button>
      </div>
    </div>
  )
}
