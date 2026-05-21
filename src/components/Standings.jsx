import React from 'react'
import { Card } from './UI'

function computeStandings(players, fixtures) {
  const table = {}
  players.forEach(p => {
    table[p.id] = { ...p, mp: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, form: [] }
  })
  const played = fixtures.filter(f => f.played)
  played.forEach(f => {
    const h = table[f.home_player_id], a = table[f.away_player_id]
    if (!h || !a) return
    h.mp++; a.mp++
    h.gf += f.home_goals || 0; h.ga += f.away_goals || 0
    a.gf += f.away_goals || 0; a.ga += f.home_goals || 0
    if (f.home_goals > f.away_goals) { h.w++; a.l++; h.form.push('W'); a.form.push('L') }
    else if (f.home_goals < f.away_goals) { a.w++; h.l++; h.form.push('L'); a.form.push('W') }
    else { h.d++; a.d++; h.form.push('D'); a.form.push('D') }
  })
  return Object.values(table).sort((a, b) => {
    const pa = a.w * 3 + a.d, pb = b.w * 3 + b.d
    if (pb !== pa) return pb - pa
    const gda = a.gf - a.ga, gdb = b.gf - b.ga
    if (gdb !== gda) return gdb - gda
    return b.gf - a.gf
  })
}

const dotColor = { W: '#00c96a', D: '#f0a500', L: '#ff4d4d' }

export default function Standings({ players, fixtures }) {
  const rows = computeStandings(players, fixtures)
  const total = rows.length

  function posStyle(i) {
    if (i === 0) return { background: '#FFD700', color: '#111' }
    if (i === 1) return { background: '#c0c0c0', color: '#111' }
    if (i === 2) return { background: '#cd7f32', color: '#fff' }
    if (i < 4) return { background: 'rgba(0,100,255,0.3)', color: '#5599ff', border: '1px solid rgba(0,100,255,0.4)' }
    if (total > 4 && i >= total - 2) return { background: 'rgba(255,77,77,0.2)', color: '#ff4d4d', border: '1px solid rgba(255,77,77,0.3)' }
    return { background: 'var(--surface3)', color: 'var(--muted)' }
  }

  const th = { background: 'var(--surface2)', color: 'var(--muted)', fontSize: 11, fontWeight: 600, letterSpacing: '0.8px', textTransform: 'uppercase', padding: '10px 12px', textAlign: 'center' }

  return (
    <div>
      <div style={{ fontFamily: 'var(--font-display)', fontSize: 32, fontWeight: 800, letterSpacing: 1, textTransform: 'uppercase', color: 'var(--text)', marginBottom: 24, display: 'flex', alignItems: 'center', gap: 10 }}>
        <i className="ti ti-trophy" style={{ color: 'var(--green)', fontSize: 28 }} />
        Live Standings
        <span style={{ fontSize: 14, fontWeight: 400, marginLeft: 8, color: 'var(--muted)', display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#ff4d4d', display: 'inline-block', animation: 'pulse 1.2s infinite' }} />
          Live
        </span>
      </div>

      <style>{`@keyframes pulse{0%,100%{opacity:1}50%{opacity:0.3}}`}</style>

      <Card style={{ padding: 0, overflow: 'hidden' }}>
        {!rows.length ? (
          <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--muted)', fontSize: 15 }}>
            <i className="ti ti-trophy" style={{ fontSize: 40, display: 'block', marginBottom: 12 }} />
            Register players to see standings
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
            <thead>
              <tr>
                <th style={{ ...th, width: 40 }}>#</th>
                <th style={{ ...th, textAlign: 'left', paddingLeft: 16 }}>Player</th>
                <th style={th}>MP</th>
                <th style={th}>W</th>
                <th style={th}>D</th>
                <th style={th}>L</th>
                <th style={th}>GF</th>
                <th style={th}>GA</th>
                <th style={th}>GD</th>
                <th style={th}>Form</th>
                <th style={th}>Pts</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => {
                const pts = r.w * 3 + r.d
                const gd = r.gf - r.ga
                const form = r.form.slice(-5)
                return (
                  <tr key={r.id} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td style={{ padding: '11px 12px', textAlign: 'center' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 26, height: 26, borderRadius: '50%', fontWeight: 700, fontSize: 13, ...posStyle(i) }}>
                        {i + 1}
                      </span>
                    </td>
                    <td style={{ padding: '11px 12px', paddingLeft: 16 }}>
                      <strong>{r.name}</strong>
                      <div style={{ fontSize: 12, color: 'var(--muted)' }}>{r.club}</div>
                    </td>
                    {[r.mp, r.w, r.d, r.l, r.gf, r.ga].map((v, j) => (
                      <td key={j} style={{ padding: '11px 12px', textAlign: 'center' }}>{v}</td>
                    ))}
                    <td style={{ padding: '11px 12px', textAlign: 'center', color: gd > 0 ? 'var(--green)' : gd < 0 ? 'var(--red)' : 'var(--muted)' }}>
                      {gd > 0 ? '+' : ''}{gd}
                    </td>
                    <td style={{ padding: '11px 12px', textAlign: 'center' }}>
                      <div style={{ display: 'flex', gap: 3, justifyContent: 'center' }}>
                        {form.length ? form.map((f, j) => (
                          <span key={j} style={{ width: 14, height: 14, borderRadius: '50%', background: dotColor[f], fontSize: 9, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}>{f}</span>
                        )) : <span style={{ color: 'var(--muted)', fontSize: 12 }}>—</span>}
                      </div>
                    </td>
                    <td style={{ padding: '11px 12px', textAlign: 'center' }}>
                      <span style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700, color: 'var(--green)' }}>{pts}</span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </Card>

      <div style={{ display: 'flex', gap: 16, marginTop: 12, flexWrap: 'wrap' }}>
        {[
          { label: 'Champion', style: { background: '#FFD700', color: '#111' } },
          { label: 'Top 4 Qualifier', style: { background: 'rgba(0,100,255,0.3)', color: '#5599ff', border: '1px solid rgba(0,100,255,0.4)' } },
          { label: 'Relegation Zone', style: { background: 'rgba(255,77,77,0.2)', color: '#ff4d4d', border: '1px solid rgba(255,77,77,0.3)' } },
        ].map(({ label, style }) => (
          <span key={label} style={{ fontSize: 12, color: 'var(--muted)', display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ width: 16, height: 16, borderRadius: '50%', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 700, ...style }}>•</span>
            {label}
          </span>
        ))}
      </div>
    </div>
  )
}
