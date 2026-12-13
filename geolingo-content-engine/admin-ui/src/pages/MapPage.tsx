import { useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import { api, qs } from '../api'

const COLORS: Record<string, string> = { approved: '#1f8f4e', auto_checked: '#4a6cf7', candidate: '#e0a800', rejected: '#c0392b' }

export function MapPage({ onOpen }: { onOpen: (id: string) => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const map = useRef<L.Map | null>(null)
  const layer = useRef<L.LayerGroup | null>(null)
  const [country, setCountry] = useState('')
  const [status, setStatus] = useState('')
  const [n, setN] = useState(0)

  useEffect(() => {
    if (!ref.current || map.current) return
    map.current = L.map(ref.current).setView([20, 10], 2)
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18, attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map.current)
    layer.current = L.layerGroup().addTo(map.current)
  }, [])

  useEffect(() => {
    api<any[]>('/admin/v1/map?' + qs({ country, status })).then(pts => {
      layer.current?.clearLayers()
      setN(pts.length)
      pts.forEach((p, i) => {
        // bundle photos without coordinates sit at the country centre: spread them a little
        const j = p.approx ? 0.6 : 0
        const lat = p.lat + (p.approx ? Math.sin(i * 2.4) * j * Math.sqrt(i % 30) / 3 : 0)
        const lon = p.lon + (p.approx ? Math.cos(i * 2.4) * j * Math.sqrt(i % 30) / 3 : 0)
        L.circleMarker([lat, lon], {
          radius: p.approx ? 4 : 6, color: COLORS[p.status] || '#555', weight: p.approx ? 1 : 2,
          dashArray: p.approx ? '2' : undefined, fillOpacity: 0.6,
        }).bindTooltip(`${p.country_code} · ${p.status} · d${p.difficulty}${p.approx ? ' · approx (no coords yet)' : ''}`)
          .on('click', () => onOpen(p.id)).addTo(layer.current!)
      })
    }).catch(() => setN(0))
  }, [country, status])

  return (
    <div className="card">
      <div className="row" style={{ marginBottom: 8 }}>
        <input placeholder="Country (ISO2)" value={country} onChange={e => setCountry(e.target.value.toUpperCase())} style={{ width: 120 }} />
        <select value={status} onChange={e => setStatus(e.target.value)}>
          <option value="">all statuses</option>
          {Object.keys(COLORS).map(s => <option key={s}>{s}</option>)}
        </select>
        <span className="muted">{n} points. Dashed = no coordinates yet (placed near the country centre; run enrich-mapillary).</span>
      </div>
      <div id="map" ref={ref} />
    </div>
  )
}
