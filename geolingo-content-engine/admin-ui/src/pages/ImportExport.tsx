import { useState } from 'react'
import { api, getToken } from '../api'

const ENTITIES = ['exercises', 'locations', 'countries', 'lessons', 'features']

export function ImportExport() {
  const [kind, setKind] = useState('exercises')
  const [result, setResult] = useState('')

  const download = async (entity: string, format: string) => {
    const r = await fetch(`/admin/v1/export?entity=${entity}&format=${format}`, { headers: { 'X-Admin-Token': getToken() } })
    if (!r.ok) { setResult(`export failed: ${r.status}`); return }
    const blob = await r.blob()
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob); a.download = `geolingo_${entity}.${format}`; a.click()
  }
  const upload = async (file: File) => {
    try {
      const parsed = JSON.parse(await file.text())
      const items = Array.isArray(parsed) ? parsed : parsed.items
      const r = await api('/admin/v1/import', { method: 'POST', body: JSON.stringify({ kind, items }) })
      setResult(JSON.stringify(r, null, 1))
    } catch (e) { setResult(String(e)) }
  }
  return (
    <>
      <div className="card">
        <h3>Export</h3>
        <table><tbody>{ENTITIES.map(e => (
          <tr key={e}><td>{e}</td><td><button className="btn" onClick={() => download(e, 'json')}>JSON</button>{' '}
            {(e === 'exercises' || e === 'locations') && <button className="btn" onClick={() => download(e, 'csv')}>CSV</button>}</td></tr>
        ))}</tbody></table>
      </div>
      <div className="card">
        <h3>Bulk import</h3>
        <p className="muted">JSON array or an export envelope ({'{"items": [...]}'}). Imported exercises go to <b>needs_review</b>; locations to <b>candidate</b>. Items failing QA or with non-free licenses are refused.</p>
        <div className="row">
          <select value={kind} onChange={e => setKind(e.target.value)}><option>exercises</option><option>locations</option></select>
          <input type="file" accept=".json,application/json" onChange={e => e.target.files?.[0] && upload(e.target.files[0])} />
        </div>
        {result && <pre>{result}</pre>}
      </div>
    </>
  )
}
