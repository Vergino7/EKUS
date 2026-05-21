import React, { useState } from 'react'
import { supabase } from '../lib/supabase'
import { Card, CardTitle, Btn, FormGroup, FormGrid, Input, Select, EmptyState } from './UI'

export default function Players({ players, onRefresh, showToast }) {
  const [name, setName] = useState('')
  const [club, setClub] = useState('')
  const [platform, setPlatform] = useState('PS5')
  const [tag, setTag] = useState('')
  const [saving, setSaving] = useState(false)

  async function registerPlayer() {
    if (!name.trim() || !club.trim()) return showToast('⚠ Name and Club are required')
    if (players.find(p => p.name.toLowerCase() === name.trim().toLowerCase())) return showToast('⚠ Player already registered')
    setSaving(true)
    const { error } = await supabase.from('players').insert([{ name: name.trim(), club: club.trim(), platform, tag: tag.trim() }])
    setSaving(false)
    if (error) return showToast('Error: ' + error.message)
    setName(''); setClub(''); setTag('')
    onRefresh()
    showToast('✓ ' + name.trim() + ' registered!')
  }

  async function removePlayer(id) {
    if (!confirm('Remove this player? Their fixture history will remain.')) return
    const { error } = await supabase.from('players').delete().eq('id', id)
    if (error) return showToast('Error: ' + error.message)
    onRefresh()
    showToast('Player removed')
  }

  return (
    <div>
      <div style={{ fontFamily: 'var(--font-display)', fontSize: 32, fontWeight: 800, letterSpacing: 1, textTransform: 'uppercase', color: 'var(--text)', marginBottom: 24, display: 'flex', alignItems: 'center', gap: 10 }}>
        <i className="ti ti-users" style={{ color: 'var(--green)', fontSize: 28 }} />
        Player Registration
      </div>

      <Card>
        <CardTitle icon="user-plus">Register New Player</CardTitle>
        <FormGrid cols={2}>
          <FormGroup label="Player Name">
            <Input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Agino FC" />
          </FormGroup>
          <FormGroup label="Club Name">
            <Input value={club} onChange={e => setClub(e.target.value)} placeholder="e.g. Real Madrid" />
          </FormGroup>
          <FormGroup label="Platform">
            <Select value={platform} onChange={e => setPlatform(e.target.value)}>
              <option value="PS5">PlayStation 5</option>
              <option value="Xbox">Xbox Series X</option>
              <option value="PC">PC</option>
            </Select>
          </FormGroup>
          <FormGroup label="Gamer Tag">
            <Input value={tag} onChange={e => setTag(e.target.value)} placeholder="e.g. @GamerTag" />
          </FormGroup>
        </FormGrid>
        <div style={{ marginTop: 16 }}>
          <Btn onClick={registerPlayer} icon="plus" disabled={saving}>{saving ? 'Saving...' : 'Register Player'}</Btn>
        </div>
      </Card>

      <div style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700, letterSpacing: '0.5px', textTransform: 'uppercase', color: 'var(--green)', marginBottom: 16 }}>
        <i className="ti ti-list" aria-hidden="true" /> Registered Players ({players.length})
      </div>

      {!players.length ? (
        <EmptyState icon="users" message="No players yet. Register your first player above." />
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 14 }}>
          {players.map(p => (
            <div key={p.id} style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, padding: 16, display: 'flex', flexDirection: 'column', gap: 8, position: 'relative' }}>
              <button onClick={() => removePlayer(p.id)} style={{ position: 'absolute', top: 10, right: 10, background: 'none', border: 'none', color: 'var(--muted)', fontSize: 16, padding: 2, cursor: 'pointer' }} aria-label="Remove player">
                <i className="ti ti-x" />
              </button>
              <div style={{ width: 46, height: 46, borderRadius: '50%', background: 'var(--surface3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700, color: 'var(--green)', border: '2px solid var(--border2)', marginBottom: 4 }}>
                {p.name.charAt(0).toUpperCase()}
              </div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700 }}>{p.name}</div>
              <div style={{ fontSize: 12, color: 'var(--muted)' }}><i className="ti ti-shield" style={{ fontSize: 12 }} aria-hidden="true" /> {p.club}</div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <span style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.5px', textTransform: 'uppercase', padding: '3px 8px', borderRadius: 4, background: 'rgba(0,255,135,0.1)', color: 'var(--green)' }}>{p.platform}</span>
                {p.tag && <span style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.5px', textTransform: 'uppercase', padding: '3px 8px', borderRadius: 4, background: 'rgba(255,215,0,0.1)', color: 'var(--gold)' }}>{p.tag}</span>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
