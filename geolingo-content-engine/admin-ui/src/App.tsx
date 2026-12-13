import { useState } from 'react'
import { getToken, setToken } from './api'
import { Dashboard } from './pages/Dashboard'
import { MapPage } from './pages/MapPage'
import { Locations } from './pages/Locations'
import { Exercises } from './pages/Exercises'
import { ImportExport } from './pages/ImportExport'
import { Licenses } from './pages/Licenses'

const TABS = {
  dashboard: 'Dashboard', map: 'Map', locations: 'Locations & features', exercises: 'Exercises',
  importexport: 'Import / Export', licenses: 'Licenses & costs',
} as const
type Tab = keyof typeof TABS

export function App() {
  const [tab, setTab] = useState<Tab>('dashboard')
  const [token, setTok] = useState(getToken())
  const [focusLoc, setFocusLoc] = useState<string | null>(null)
  return (
    <>
      <header>
        <h1>GeoLingo Content Engine</h1>
        <nav>
          {(Object.keys(TABS) as Tab[]).map(t => (
            <button key={t} className={tab === t ? 'active' : ''} onClick={() => setTab(t)}>{TABS[t]}</button>
          ))}
        </nav>
        <input type="password" placeholder="Admin token" value={token}
               onChange={e => { setTok(e.target.value); setToken(e.target.value) }} />
      </header>
      <main key={token}>
        {tab === 'dashboard' && <Dashboard />}
        {tab === 'map' && <MapPage onOpen={id => { setFocusLoc(id); setTab('locations') }} />}
        {tab === 'locations' && <Locations focusId={focusLoc} />}
        {tab === 'exercises' && <Exercises />}
        {tab === 'importexport' && <ImportExport />}
        {tab === 'licenses' && <Licenses />}
      </main>
    </>
  )
}
