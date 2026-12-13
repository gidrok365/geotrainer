import { useEffect, useState } from 'react'
import { api } from '../api'

export function Licenses() {
  const [lic, setLic] = useState<any>(null)
  const [cost, setCost] = useState<any>(null)
  const [err, setErr] = useState('')
  useEffect(() => {
    api('/admin/v1/licenses').then(setLic).catch(e => setErr(String(e)))
    api('/admin/v1/costs').then(setCost).catch(e => setErr(String(e)))
  }, [])
  if (err) return <p className="err">{err}</p>
  if (!lic || !cost) return <p>Loading…</p>
  return (
    <div className="split">
      <div className="card">
        <h3>License control</h3>
        <table><thead><tr><th>source</th><th>license</th><th>locations</th></tr></thead><tbody>
          {lic.by_source_license.map((r: any, i: number) => <tr key={i}><td>{r.source}</td><td>{r.license}</td><td>{r.count}</td></tr>)}
        </tbody></table>
        <p>Missing attribution: <b>{lic.missing_attribution}</b> · Non-allowed licenses: <b className={lic.non_allowed_licenses.length ? 'err' : ''}>{lic.non_allowed_licenses.length}</b></p>
        <h4>Obligations</h4>
        <ul>{Object.entries(lic.obligations).map(([k, v]) => <li key={k}><b>{k}</b>: {String(v)}</li>)}</ul>
      </div>
      <div className="card">
        <h3>API usage & costs</h3>
        <p>Paid services allowed: <b>{String(cost.allow_paid_services)}</b> · budget ${cost.monthly_budget_usd} · spent <b>${cost.total_cost_usd}</b></p>
        <table><thead><tr><th>provider</th><th>calls</th><th>failed</th><th>cost $</th></tr></thead><tbody>
          {cost.usage.map((u: any) => <tr key={u.provider}><td>{u.provider}</td><td>{u.calls}</td><td>{u.failed}</td><td>{u.cost_usd}</td></tr>)}
          {cost.usage.length === 0 && <tr><td colSpan={4} className="muted">No external API calls recorded yet.</td></tr>}
        </tbody></table>
        <h4>Projections (content acquisition)</h4>
        <table><thead><tr><th>locations</th><th>API $</th><th>images GB</th><th>CPU h</th><th>review h</th></tr></thead><tbody>
          {cost.projections.acquisition.map((r: any) => <tr key={r.locations}><td>{r.locations}</td><td>{r.api_cost_usd}</td><td>{r.image_storage_gb}</td><td>{r.cpu_hours}</td><td>{r.human_review_hours}</td></tr>)}
        </tbody></table>
        <h4>Projections (serving)</h4>
        <table><thead><tr><th>users</th><th>GB/mo</th><th>rps</th><th>$ / month</th></tr></thead><tbody>
          {cost.projections.serving.map((r: any) => <tr key={r.active_users}><td>{r.active_users}</td><td>{r.traffic_gb_month}</td><td>{r.avg_requests_per_second}</td><td>{r.total_usd_month}</td></tr>)}
        </tbody></table>
      </div>
    </div>
  )
}
