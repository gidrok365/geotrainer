import { useEffect, useState } from 'react'
import { api, qs, Exercise } from '../api'

const TYPES = ['guess_country', 'guess_region', 'identify_script', 'sign_country', 'bollard_country', 'find_clue',
  'compare_countries', 'architecture_country', 'place_on_map', 'choose_explanation']

export function Exercises() {
  const [f, setF] = useState({ qa_status: 'needs_review', type: '', country: '' })
  const [page, setPage] = useState(0)
  const [data, setData] = useState<{ total: number; items: Exercise[] }>({ total: 0, items: [] })
  const [sel, setSel] = useState<Exercise | null>(null)
  const [edit, setEdit] = useState<any>(null)
  const [msg, setMsg] = useState('')

  const load = () => api('/admin/v1/exercises?' + qs({ ...f, limit: 40, offset: page * 40 })).then(setData).catch(e => setMsg(String(e)))
  useEffect(() => { load() }, [f, page])
  const choose = (e: Exercise) => { setSel(e); setEdit(null); setMsg('') }
  const review = async (action: string) => {
    try { setSel(await api(`/admin/v1/exercises/${sel!.id}/review`, { method: 'POST', body: JSON.stringify({ action }) })); load() }
    catch (e) { setMsg(String(e)) }
  }
  const save = async () => {
    try {
      setSel(await api(`/admin/v1/exercises/${sel!.id}`, { method: 'PATCH', body: JSON.stringify(edit) }))
      setEdit(null); setMsg('Saved — status reset to needs_review.'); load()
    } catch (e) { setMsg(String(e)) }
  }
  const set = (k: string, v: string) => { setPage(0); setF({ ...f, [k]: v }) }

  return (
    <div className="split">
      <div className="card">
        <div className="row">
          <select value={f.qa_status} onChange={e => set('qa_status', e.target.value)}>
            <option value="">any status</option>{['needs_review', 'auto_verified', 'approved', 'rejected'].map(s => <option key={s}>{s}</option>)}
          </select>
          <select value={f.type} onChange={e => set('type', e.target.value)}><option value="">any type</option>{TYPES.map(t => <option key={t}>{t}</option>)}</select>
          <input placeholder="Country" style={{ width: 80 }} value={f.country} onChange={e => set('country', e.target.value.toUpperCase())} />
        </div>
        <p className="muted">{data.total} exercises</p>
        <table><tbody>
          {data.items.map(e => (
            <tr key={e.id} className={'clickable ' + (sel?.id === e.id ? 'sel' : '')} onClick={() => choose(e)}>
              <td><span className={'pill ' + e.qa_status}>{e.qa_status}</span><br /><span className="muted">{e.type}</span></td>
              <td>{e.prompt.en.slice(0, 90)}<br /><span className="muted">{e.country_code} · {e.level} · d{e.difficulty}</span></td>
            </tr>
          ))}
        </tbody></table>
        <div className="row"><button className="btn" disabled={page === 0} onClick={() => setPage(page - 1)}>‹</button>
          <span>page {page + 1}</span><button className="btn" disabled={(page + 1) * 40 >= data.total} onClick={() => setPage(page + 1)}>›</button></div>
      </div>
      <div className="card">
        {!sel ? <p className="muted">Select an exercise.</p> : (
          <>
            <div className="row"><span className={'pill ' + sel.qa_status}>{sel.qa_status}</span><b>{sel.type}</b>
              <span className="muted">{sel.id} · v{sel.version} · {sel.skill_category} · {sel.level}</span></div>
            {sel.media?.image_url && <><img className="photo" src={sel.media.image_url} style={{ marginTop: 8 }} />
              <p className="muted">{sel.media.attribution} · {sel.media.license}</p></>}
            {!edit ? (
              <>
                <h3>{sel.prompt.en}</h3><p>{sel.prompt.ru}</p>
                {sel.options?.map(o => <div key={o.id} className={'opt ' + (o.id === sel.correct_option_id ? 'correct' : '')}>{o.id}) {o.label.en} / {o.label.ru}</div>)}
                {sel.answer_format === 'map_point' && <p>Correct point: {sel.correct_answer.lat}, {sel.correct_answer.lon}</p>}
                <p><b>Explanation:</b> {sel.explanation.en}<br />{sel.explanation.ru}</p>
                {sel.tips && sel.tips.length > 0 && <p className="muted">Tips (editorial): {sel.tips.map((t: any) => t.text).join(' · ')}</p>}
                <p className="muted">Sources: {sel.sources.map((s, i) => <span key={i}>{s.url ? <a href={s.url} target="_blank">{s.title}</a> : s.title}{' · '}</span>)}</p>
                <p className="muted">Evidence: {JSON.stringify(sel.evidence)}</p>
                {sel.qa_report?.errors?.length > 0 && <p className="err">QA errors: {sel.qa_report.errors.join(', ')}</p>}
                <div className="row">
                  <button className="btn ok" onClick={() => review('approve')}>Approve</button>
                  <button className="btn bad" onClick={() => review('reject')}>Reject</button>
                  <button className="btn" onClick={() => review('needs_review')}>Back to review</button>
                  <button className="btn" onClick={() => setEdit({ prompt: sel.prompt, explanation: sel.explanation, difficulty: sel.difficulty })}>Edit</button>
                </div>
              </>
            ) : (
              <>
                <h3>Edit</h3>
                {(['prompt', 'explanation'] as const).map(k => (['en', 'ru'] as const).map(l => (
                  <div key={k + l}><label>{k} ({l})</label>
                    <textarea value={edit[k][l]} onChange={e => setEdit({ ...edit, [k]: { ...edit[k], [l]: e.target.value } })} /></div>)))}
                <label>difficulty </label>
                <select value={edit.difficulty} onChange={e => setEdit({ ...edit, difficulty: Number(e.target.value) })}>{[1, 2, 3, 4, 5].map(d => <option key={d}>{d}</option>)}</select>
                <div className="row" style={{ marginTop: 8 }}><button className="btn ok" onClick={save}>Save</button><button className="btn" onClick={() => setEdit(null)}>Cancel</button></div>
              </>
            )}
            {msg && <p className="muted">{msg}</p>}
          </>
        )}
      </div>
    </div>
  )
}
