import React, { useState } from 'react'
import { supabase } from '../lib/supabase'
import { Card, CardTitle, Btn, FormGroup, FormGrid, Input, Select, Modal, EmptyState } from './UI'

export default function Fixtures({ players, fixtures, onRefresh, showToast }) {
  const [homeId, setHomeId] = useState('')
  const [awayId, setAwayId] = useState('')
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [round, setRound] = useState('')
  const [comp, setComp] = useState('League Season')
  const [saving, setSaving] = useState(false)
  const [tab, setTab] = useState('all')
  const [modalFx, setModalFx] = useState(null)
  const [homeGoals, setHomeGoals] = useState(0)
  const [awayGoals, setAwayGoals] = useState(0)

  async function createFixture() {
    if (!homeId || !awayId) return showToast('⚠ Select both players')
    if (homeId === awayId) return showToast('⚠ Players must be different')
    setSaving(true)
    const { error } = await supabase.from('fixtures').insert([{
      home_player_id: homeId,
      away_player_id: awayId,
      match_date: date || null,
      round: round || 'Matchday',
      competition: comp,
      played: false,
      home_goals: 0,
      away_goals: 0,
    }])
    setSaving(false)
    if (error) return showToast('Error: ' + error.message)
    setHomeId(''); setAwayId(''); setRound('')
    onRefresh()
    showToast('✓ Fixture created!')
  }

  function openModal(fx) {
    setModalFx(fx)
    setHomeGoals(fx.played ? fx.home_goals : 0)
    setAwayGoals(fx.played ? fx.away_goals : 0)
  }

  async function saveResult() {
    const { error } = await supabase.from('fixtures').update({
      home_goals: parseInt(homeGoals) || 0,
      away_goals: parseInt(awayGoals) || 0,
      played: true,
    }).eq('id', modalFx.id)
    if (error) return showToast('Error: ' + error.message)
    setModalFx(null)
    onRefresh()
    const home = players.find(p => p.id === modalFx.home_player_id)
    const away = players.find(p => p.id === modalFx.away_player_id)
    showToast(`✓ ${home?.name} ${homeGoals}–${awayGoals} ${away?.name}`)
  }

  async function deleteFixture(id) {
    if (!confirm('Delete this fixture?')) return
    const { error } = await supabase.from('fixtures').delete().eq('id', id)
    if (error) return showToast('Error: ' + error.message)
    onRefresh()
    showToast('Fixture deleted')
  }

  const filtered = fixtures.filter(f =>
    tab === 'all' ? true : tab === 'pending' ? !f.played : f.played
  )

  return (
    <div>
      <div style={{ fontFamily: 'var(--font-display)', fontSize: 32, fontWeight: 800, letterSpacing: 1, textTransform: 'uppercase', color: 'var(--text)', marginBottom: 24, display: 'flex', alignItems: 'center', gap: 10 }}>
        <i className="ti ti-calendar-event" style={{ color: 'var(--green)', fontSize: 28 }} />
        Fixtures
      </div>

      <Card>
        <CardTitle icon="plus">Create Fixture</CardTitle>
        <FormGrid cols={3}>
          <FormGroup label="Home Player">
            <Select value={homeId} onChange={e => setHomeId(e.target.value)}>
              <option value="">— Select —</option>
              {players.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </Select>
          </FormGroup>
          <FormGroup label="Away Player">
            <Select value={awayId} onChange={e => setAwayId(e.target.value)}>
              <option value="">— Select —</option>
              {players.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </Select>
          </FormGroup>
          <FormGroup label="Match Date">
            <Input type="date" value={date} onChange={e => setDate(e.target.value)} />
          </FormGroup>
          <FormGroup label="Round / Matchday">
            <Input value={round} onChange={e => setRound(e.target.value)} placeholder="e.g. Matchday 1" />
          </FormGroup>
          <FormGroup label="Competition">
            <Select value={comp} onChange={e => setComp(e.target.value)}>
              <option>League Season</option>
              <option>Cup Round 1</option>
              <option>Playoffs</option>
              <option>Friendly</option>
            </Select>
          </FormGroup>
        </FormGrid>
        <div style={{ marginTop: 16 }}>
          <Btn onClick={createFixture} icon="calendar-plus" disabled={saving}>{saving ? 'Saving...' : 'Add Fixture'}</Btn>
        </div>
      </Card>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 20 }}>
        {['all','pending','played'].map(t => (
          <button key={t} onClick={() => setTab(t)} style={{ background: tab === t ? 'rgba(0,255,135,0.1)' : 'var(--surface2)', border: `1px solid ${tab === t ? 'var(--border2)' : 'var(--border)'}`, borderRadius: 7, color: tab === t ? 'var(--green)' : 'var(--muted)', fontFamily: 'var(--font-display)', fontSize: 13, fontWeight: 600, letterSpacing: '0.5px', textTransform: 'uppercase', padding: '8px 16px', cursor: 'pointer' }}>
            {t}
          </button>
        ))}
      </div>

      {!filtered.length ? (
        <EmptyState icon="calendar" message={fixtures.length ? 'No fixtures in this filter.' : 'Add players first, then create fixtures.'} />
      ) : filtered.map(f => {
        const home = players.find(p => p.id === f.home_player_id)
        const away = players.find(p => p.id === f.away_player_id)
        return (
          <div key={f.id} style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, padding: '14px 18px', display: 'grid', gridTemplateColumns: '1fr auto 1fr auto', alignItems: 'center', gap: 12, marginBottom: 10 }}>
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 17, fontWeight: 700, textAlign: 'right' }}>{home?.name || 'Unknown'}</div>
              <div style={{ fontSize: 12, color: 'var(--muted)', textAlign: 'right' }}>Home</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 8, padding: '6px 14px', fontFamily: 'var(--font-display)', fontSize: f.played ? 22 : 14, fontWeight: 800, letterSpacing: f.played ? 2 : 0, color: f.played ? 'var(--green)' : 'var(--muted)', textAlign: 'center', minWidth: 80 }}>
                {f.played ? `${f.home_goals} – ${f.away_goals}` : 'vs'}
              </div>
              <div style={{ fontSize: 12, color: 'var(--muted)', textAlign: 'center', marginTop: 4 }}>{f.match_date || 'TBD'} · {f.round}</div>
              <div style={{ marginTop: 4, textAlign: 'center' }}>
                <span style={{ fontSize: 11, fontWeight: 600, padding: '3px 8px', borderRadius: 4, textTransform: 'uppercase', background: f.played ? 'rgba(0,255,135,0.1)' : 'rgba(255,165,0,0.1)', color: f.played ? 'var(--green)' : '#ffa500' }}>{f.played ? 'Played' : 'Pending'}</span>
              </div>
            </div>
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 17, fontWeight: 700 }}>{away?.name || 'Unknown'}</div>
              <div style={{ fontSize: 12, color: 'var(--muted)' }}>Away</div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <Btn size="sm" variant="outline" icon="edit" onClick={() => openModal(f)}>{f.played ? 'Edit' : 'Result'}</Btn>
              <Btn size="sm" variant="danger" icon="trash" onClick={() => deleteFixture(f.id)} />
            </div>
          </div>
        )
      })}

      {/* Result Modal */}
      <Modal open={!!modalFx} onClose={() => setModalFx(null)} title="Update Result">
        {modalFx && (() => {
          const home = players.find(p => p.id === modalFx.home_player_id)
          const away = players.find(p => p.id === modalFx.away_player_id)
          return (
            <>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700, textAlign: 'center', marginBottom: 20, color: 'var(--text)' }}>
                {home?.name}  vs  {away?.name}
              </div>
              <FormGrid cols={3}>
                <FormGroup label={`${home?.name} Goals`}>
                  <Input type="number" min={0} max={20} value={homeGoals} onChange={e => setHomeGoals(e.target.value)} />
                </FormGroup>
                <div style={{ textAlign: 'center', paddingBottom: 10, fontFamily: 'var(--font-display)', fontSize: 24, color: 'var(--muted)', alignSelf: 'end' }}>vs</div>
                <FormGroup label={`${away?.name} Goals`}>
                  <Input type="number" min={0} max={20} value={awayGoals} onChange={e => setAwayGoals(e.target.value)} />
                </FormGroup>
              </FormGrid>
              <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
                <Btn onClick={saveResult} icon="check" style={{ flex: 1 }}>Save Result</Btn>
                <Btn variant="outline" onClick={() => setModalFx(null)}>Cancel</Btn>
              </div>
            </>
          )
        })()}
      </Modal>
    </div>
  )
}
