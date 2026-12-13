// Thin client for the admin API. The token is kept in localStorage.
export const getToken = () => localStorage.getItem('geolingo_admin_token') || ''
export const setToken = (t: string) => localStorage.setItem('geolingo_admin_token', t)

export async function api<T = any>(path: string, init: RequestInit = {}): Promise<T> {
  const r = await fetch(path, {
    ...init,
    headers: { 'Content-Type': 'application/json', 'X-Admin-Token': getToken(), ...(init.headers || {}) },
  })
  if (!r.ok) {
    let msg = `${r.status}`
    try { msg += ' ' + JSON.stringify((await r.json()).detail) } catch { /* ignore */ }
    throw new Error(msg)
  }
  return r.json()
}

export const qs = (o: Record<string, any>) =>
  Object.entries(o).filter(([, v]) => v !== '' && v !== undefined && v !== null)
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`).join('&')

export type Feature = {
  id: number; feature_type: string; value: string; confidence: number; kind: string; method: string
  evidence: any; review_status: string
}
export type Location = {
  id: string; source: string; source_url: string; image_url: string; license: string; attribution: string
  lat: number | null; lon: number | null; country_code: string; country_confidence: number; country_method: string
  region_name: string | null; landscape: string; difficulty: number; quality_score: number; status: string
  metadata: any; features?: Feature[]; is_pano?: boolean | null
}
export type I18n = { en: string; ru: string }
export type Exercise = {
  id: string; type: string; skill_category: string; level: string; difficulty: number; country_code?: string
  prompt: I18n; explanation: I18n; media?: any; answer_format: string
  options?: { id: string; value: any; label: I18n }[]; correct_option_id?: string; correct_answer: any
  sources: any[]; qa_status: string; qa_report?: any; evidence?: any; tips?: any[]; version?: number
}
