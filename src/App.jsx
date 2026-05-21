import React, { useState, useEffect, useCallback } from 'react'
import { supabase } from './lib/supabase'
import { Toast, Spinner } from './components/UI'
import Dashboard from './components/Dashboard'
import Players from './components/Players'
import Fixtures from './components/Fixtures'
import Standings from './components/Standings'

const PAGES = [
  { id: 'dashboard', label: 'Dashboard', icon: 'layout-dashboard' },
  { id: 'players',   label: 'Players',   icon: 'users' },
  { id: 'fixtures',  label: 'Fixtures',  icon: 'calendar-event' },
  { id: 'standings', label: 'Standings', icon: 'trophy' },
]

export default function App() {
  const [page, setPage] = useState('dashboard')
  const [players, setPlayers] = useState([])
  const [fixtures, setFixtures] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [toast, setToast] = useState({ message: '', visible: false })

  const showToast = useCallback((msg) => {
    setToast({ message: msg, visible: true })
    setTimeout(() => setToast(t => ({ ...t, visible: false })), 2800)
  }, [])

  const fetchData = useCallback(async () => {
    try {
      const [{ data: pData, error: pErr }, { data: fData, error: fErr }] = await Promise.all([
        supabase.from('players').select('*').order('created_at', { ascending: true }),
        supabase.from('fixtures').select('*').order('match_date', { ascending: true }),
      ])
      if (pErr) throw pErr
      if (fErr) throw fErr
      setPlayers(pData || [])
      setFixtures(fData || [])
      setError(null)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchData()

    // Realtime subscriptions
    const playersSub = supabase.channel('players-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'players' }, fetchData)
      .subscribe()

    const fixturesSub = supabase.channel('fixtures-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'fixtures' }, fetchData)
      .subscribe()

    return () => {
      supabase.removeChannel(playersSub)
      supabase.removeChannel(fixturesSub)
    }
  }, [fetchData])

  const navStyle = (id) => ({
    background: 'transparent',
    border: 'none',
    color: page === id ? 'var(--green)' : 'var(--muted)',
    fontFamily: 'var(--font-display)',
    fontSize: 15,
    fontWeight: 600,
    letterSpacing: '0.5px',
    padding: '8px 16px',
    cursor: 'pointer',
    borderRadius: '6px 6px 0 0',
    textTransform: 'uppercase',
    borderBottom: page === id ? '2px solid var(--green)' : '2px solid transparent',
    background: page === id ? 'rgba(0,255,135,0.08)' : 'transparent',
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    transition: 'all 0.15s',
  })

  return (
    <div style={{ minHeight: '100vh', background: 'var(--pitch)' }}>
      {/* Header */}
      <header style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border2)', padding: '0 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 60, position: 'sticky', top: 0, zIndex: 100 }}>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 800, letterSpacing: 1, color: 'var(--green)', display: 'flex', alignItems: 'center', gap: 8 }}>
          <i className="ti ti-ball-football" aria-hidden="true" />
          FC<span style={{ color: 'var(--text)' }}>26</span>.GG
        </div>
        <nav style={{ display: 'flex', gap: 4 }}>
          {PAGES.map(p => (
            <button key={p.id} style={navStyle(p.id)} onClick={() => setPage(p.id)}>
              <i className={`ti ti-${p.icon}`} aria-hidden="true" />
              {p.label}
            </button>
          ))}
        </nav>
      </header>

      {/* Main content */}
      <main style={{ maxWidth: 960, margin: '0 auto', padding: '28px 24px' }}>
        {loading ? (
          <Spinner />
        ) : error ? (
          <div style={{ textAlign: 'center', padding: '60px 20px' }}>
            <i className="ti ti-alert-circle" style={{ fontSize: 40, color: 'var(--red)', display: 'block', marginBottom: 12 }} />
            <div style={{ color: 'var(--red)', marginBottom: 8, fontWeight: 600 }}>Connection Error</div>
            <div style={{ color: 'var(--muted)', fontSize: 14, marginBottom: 20 }}>{error}</div>
            <div style={{ color: 'var(--muted)', fontSize: 13 }}>
              Make sure your <code style={{ background: 'var(--surface2)', padding: '2px 6px', borderRadius: 4 }}>.env.local</code> file has valid Supabase credentials.
            </div>
          </div>
        ) : (
          <>
            {page === 'dashboard' && <Dashboard players={players} fixtures={fixtures} />}
            {page === 'players'   && <Players   players={players} onRefresh={fetchData} showToast={showToast} />}
            {page === 'fixtures'  && <Fixtures  players={players} fixtures={fixtures} onRefresh={fetchData} showToast={showToast} />}
            {page === 'standings' && <Standings players={players} fixtures={fixtures} />}
          </>
        )}
      </main>

      <Toast message={toast.message} visible={toast.visible} />
    </div>
  )
}
