import React from 'react'
import { Card, CardTitle, StatCard } from './UI'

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
    h.gf += f.home_goals; h.ga += f.away_goals
    a.gf += f.away_goals; a.ga += f.home_goals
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

export default function Dashboard({ players, fixtures }) {
  const played = fixtures.filter(f => f.played)
  const totalGoals = played.reduce((s, f) => s + (f.home_goals || 0) + (f.away_goals || 0), 0)
  const standings = computeStandings(players, fixtures)
  const top3 = standings.slice(0, 3)
  const medals = ['🥇', '🥈', '🥉']
  const recent = [...played].slice(-4).reverse()

  // Top scorer: player with most goals
  const goalMap = {}
  players.forEach(p => { goalMap[p.id] = 0 })
  played.forEach(f => {
    if (goalMap[f.home_player_id] !== undefined) goalMap[f.home_player_id] += f.home_goals || 0
    if (goalMap[f.away_player_id] !== undefined) goalMap[f.away_player_id] += f.away_goals || 0
  })
  const topScorer = players.reduce((best, p) => (!best || goalMap[p.id] > goalMap[best.id]) ? p : best, null)

  return (
    <div>
      <h2 className="sr-only">Dashboard overview</h2>
      <div style={{ fontFamily: 'var(--font-display)', fontSize: 32, fontWeight: 800, letterSpacing: 1, textTransform: 'uppercase', color: 'var(--text)', marginBottom: 24, display: 'flex', alignItems: 'center', gap: 10 }}>
        <i className="ti ti-layout-dashboard" style={{ color: 'var(--green)', fontSize: 28 }} />
        Dashboard
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 24 }}>
        <StatCard value={players.length} label="Players" />
        <StatCard value={fixtures.length} label="Fixtures" />
        <StatCard value={played.length} label="Played" />
        <StatCard value={totalGoals} label="Goals" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
        <Card>
          <CardTitle icon="trophy">Top Scorer</CardTitle>
          {topScorer && goalMap[topScorer.id] > 0 ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ width: 44, height: 44, borderRadius: '50%', background: 'var(--surface3)', border: '2px solid var(--border2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700, color: 'var(--green)' }}>
                {topScorer.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700 }}>{topScorer.name}</div>
                <div style={{ color: 'var(--muted)', fontSize: 13 }}>{topScorer.club}</div>
              </div>
              <div style={{ marginLeft: 'auto', fontFamily: 'var(--font-display)', fontSize: 36, fontWeight: 800, color: 'var(--gold)' }}>{goalMap[topScorer.id]}</div>
            </div>
          ) : <div style={{ color: 'var(--muted)', fontSize: 14 }}>No goals scored yet</div>}
        </Card>

        <Card>
          <CardTitle icon="clock">Recent Results</CardTitle>
          {recent.length ? recent.map(f => {
            const home = players.find(p => p.id === f.home_player_id)
            const away = players.find(p => p.id === f.away_player_id)
            return (
              <div key={f.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid var(--border)', fontSize: 14 }}>
                <span>{home?.name || '?'}</span>
                <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 16, color: 'var(--green)' }}>{f.home_goals} – {f.away_goals}</span>
                <span>{away?.name || '?'}</span>
              </div>
            )
          }) : <div style={{ color: 'var(--muted)', fontSize: 14 }}>No results yet</div>}
        </Card>
      </div>

      <Card>
        <CardTitle icon="podium">Current Top 3</CardTitle>
        {top3.length ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
            {top3.map((r, i) => (
              <div key={r.id} style={{ textAlign: 'center', padding: 16, background: 'var(--surface2)', borderRadius: 10, border: '1px solid var(--border)' }}>
                <div style={{ fontSize: 32, marginBottom: 6 }}>{medals[i]}</div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700 }}>{r.name}</div>
                <div style={{ fontSize: 12, color: 'var(--muted)', margin: '4px 0' }}>{r.club}</div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 800, color: 'var(--green)' }}>{r.w * 3 + r.d} pts</div>
              </div>
            ))}
          </div>
        ) : <div style={{ color: 'var(--muted)', fontSize: 14 }}>Play some matches to see rankings</div>}
      </Card>
    </div>
  )
}
