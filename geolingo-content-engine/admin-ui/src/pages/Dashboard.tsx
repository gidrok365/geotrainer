import { useEffect, useState } from 'react'
import { api } from '../api'

function Bars({ data }: { data: Record<string, number> }) {
  const max = Math.max(1, ...Object.values(data))
  return (
    <table><tbody>
      {Object.entries(data).sort((a, b) => b[1] - a[1]).map(([k, v]) => (
        <tr key={k}><td style={{ width: 140 }}>{k}</td><td><div className="bar" style={{ width: `${(v / max) * 100}%` }} /></td><td style={{ width: 60 }}>{v}</td></tr>
      ))}
    </tbody></table>
  )
}

export function Dashboard() {
  const [s, setS] = useState<any>(null)
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const load = () => api('/admin/v1/stats').then(setS).catch(e => setErr(String(e)))
  useEffect(() => { load() }, [])
  if (err) return <p className="err">{err} — enter the admin token (GEOLINGO_ADMIN_TOKEN) in the header.</p>
  if (!s) return <p>Loading…</p>
  const regen = async () => { setBusy(true); try { await api('/admin/v1/pipeline/generate', { method: 'POST' }); await load() } finally { setBusy(false) } }
  return (
    <>
      <div className="grid">
        <div className="card kpi"><b>{s.locations.total}</b>locations ({s.locations.with_coordinates} with coordinates)</div>
        <div className="card kpi"><b>{s.exercises.total}</b>exercises</div>
        <div className="card kpi"><b>{(s.exercises.by_status.auto_verified || 0) + (s.exercises.by_status.approved || 0)}</b>publishable exercises</div>
        <div className="card kpi"><b>{s.exercises.by_status.needs_review || 0}</b>waiting for review</div>
        <div className="card kpi"><b>{s.countries_in_encyclopedia}</b>encyclopedia entries</div>
        <div className="card kpi"><b>{Math.round(s.locations.max_country_share * 100)}%</b>largest single-country share</div>
      </div>
      <div className="row" style={{ marginBottom: 12 }}>
        <button className="btn" disabled={busy} onClick={regen}>{busy ? 'Generating…' : 'Regenerate exercises & lessons'}</button>
        <span className="muted">Human decisions (approved/rejected/edited) are preserved.</span>
      </div>
      <div className="split">
        <div className="card"><h3>Locations by continent</h3><Bars data={s.locations.by_continent} /></div>
        <div className="card"><h3>Locations by country</h3><Bars data={s.locations.by_country} /></div>
        <div className="card"><h3>Exercises by type</h3><Bars data={s.exercises.by_type} /></div>
        <div className="card"><h3>Exercises by QA status</h3><Bars data={s.exercises.by_status} /></div>
        <div className="card"><h3>Detected features (auto)</h3><Bars data={s.features.by_type} /></div>
        <div className="card"><h3>Lessons</h3><Bars data={s.lessons} /><h3>Location status</h3><Bars data={s.locations.by_status} /></div>
      </div>
    </>
  )
}
