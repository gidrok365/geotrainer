import { useEffect, useState } from 'react'
import { api, qs, Location, Feature } from '../api'

export function Locations({ focusId }: { focusId: string | null }) {
  const [filters, setFilters] = useState({ country: '', status: '', unverified_features: '' })
  const [page, setPage] = useState(0)
  const [data, setData] = useState<{ total: number; items: Location[] }>({ total: 0, items: [] })
  const [sel, setSel] = useState<Location | null>(null)
  const [err, setErr] = useState('')

  const load = () => api('/admin/v1/locations?' + qs({ ...filters, limit: 30, offset: page * 30 }))
    .then(setData).catch(e => setErr(String(e)))
  useEffect(() => { load() }, [filters, page])
  useEffect(() => { if (focusId) api<Location>(`/admin/v1/locations/${focusId}`).then(setSel) }, [focusId])

  const reviewFeature = async (f: Feature, action: string) => {
    await api(`/admin/v1/features/${f.id}/review`, { method: 'POST', body: JSON.stringify({ action }) })
    setSel(await api(`/admin/v1/locations/${sel!.id}`)); load()
  }
  const reviewLoc = async (action: string) => {
    await api(`/admin/v1/locations/${sel!.id}/review`, { method: 'POST', body: JSON.stringify({ action }) })
    setSel(await api(`/admin/v1/locations/${sel!.id}`)); load()
  }
  const set = (k: string, v: string) => { setPage(0); setFilters({ ...filters, [k]: v }) }

  return (
    <div className="split">
      <div className="card">
        <div className="row">
          <input placeholder="Country" style={{ width: 80 }} value={filters.country} onChange={e => set('country', e.target.value.toUpperCase())} />
          <select value={filters.status} onChange={e => set('status', e.target.value)}>
            <option value="">any status</option>{['candidate', 'auto_checked', 'approved', 'rejected'].map(s => <option key={s}>{s}</option>)}
          </select>
          <label><input type="checkbox" checked={!!filters.unverified_features} onChange={e => set('unverified_features', e.target.checked ? 'true' : '')} /> unverified features</label>
        </div>
        {err && <p className="err">{err}</p>}
        <p className="muted">{data.total} locations</p>
        <table><tbody>
          {data.items.map(l => (
            <tr key={l.id} className={'clickable ' + (sel?.id === l.id ? 'sel' : '')} onClick={() => setSel(l)}>
              <td><img src={l.image_url} style={{ width: 72, borderRadius: 4 }} loading="lazy" /></td>
              <td><b>{l.country_code}</b> {l.region_name || ''}<br /><span className={'pill ' + l.status}>{l.status}</span> d{l.difficulty} · q{l.quality_score}</td>
            </tr>
          ))}
        </tbody></table>
        <div className="row"><button className="btn" disabled={page === 0} onClick={() => setPage(page - 1)}>‹</button>
          <span>page {page + 1}</span><button className="btn" disabled={(page + 1) * 30 >= data.total} onClick={() => setPage(page + 1)}>›</button></div>
      </div>
      <div className="card">
        {!sel ? <p className="muted">Select a location.</p> : (
          <>
            <img className="photo" src={sel.image_url} />
            <p className="muted">{sel.attribution} · <a href={sel.source_url} target="_blank">source</a> · {sel.license}</p>
            <div className="row">
              <span className={'pill ' + sel.status}>{sel.status}</span>
              <b>{sel.country_code}</b> (confidence {sel.country_confidence}, {sel.country_method})
              {sel.lat != null ? <span>{sel.lat.toFixed(5)}, {sel.lon!.toFixed(5)} · {sel.region_name}</span> : <span className="muted">no coordinates yet</span>}
              <span>difficulty {sel.difficulty} · {sel.landscape} · quality {sel.quality_score}</span>
            </div>
            <div className="row" style={{ margin: '8px 0' }}>
              <button className="btn ok" onClick={() => reviewLoc('approve')}>Approve location</button>
              <button className="btn bad" onClick={() => reviewLoc('reject')}>Reject</button>
            </div>
            <h3>Features</h3>
            <p className="muted">Detected features are hypotheses. Only confirmed ones are exposed publicly or used as facts in exercises.</p>
            <table><thead><tr><th>type</th><th>value</th><th>conf.</th><th>method</th><th>status</th><th></th></tr></thead><tbody>
              {(sel.features || []).map(f => (
                <tr key={f.id}>
                  <td>{f.feature_type}</td><td><b>{f.value}</b>{f.evidence?.samples && <div className="muted">{f.evidence.samples.map((s: any) => s.text).slice(0, 3).join(' · ')}</div>}</td>
                  <td>{f.confidence.toFixed(2)}</td><td className="muted">{f.method}</td>
                  <td><span className={'pill ' + (f.kind === 'prior' ? 'prior' : f.review_status)}>{f.kind === 'prior' ? 'country prior' : f.review_status}</span></td>
                  <td>{f.kind === 'detected' && <>
                    <button className="btn" onClick={() => reviewFeature(f, 'confirm')}>✓</button>{' '}
                    <button className="btn" onClick={() => reviewFeature(f, 'reject')}>✗</button></>}</td>
                </tr>
              ))}
            </tbody></table>
          </>
        )}
      </div>
    </div>
  )
}
