import React from 'react'

/* ── Layout ── */
export function Card({ children, style }) {
  return (
    <div style={{
      background: 'var(--surface)',
      border: '1px solid var(--border)',
      borderRadius: 12,
      padding: 20,
      marginBottom: 20,
      ...style
    }}>
      {children}
    </div>
  )
}

export function CardTitle({ icon, children }) {
  return (
    <div style={{
      fontFamily: 'var(--font-display)',
      fontSize: 18,
      fontWeight: 700,
      letterSpacing: '0.5px',
      textTransform: 'uppercase',
      color: 'var(--green)',
      marginBottom: 16,
      display: 'flex',
      alignItems: 'center',
      gap: 8
    }}>
      {icon && <i className={`ti ti-${icon}`} aria-hidden="true" />}
      {children}
    </div>
  )
}

export function PageTitle({ icon, children }) {
  return (
    <div style={{
      fontFamily: 'var(--font-display)',
      fontSize: 32,
      fontWeight: 800,
      letterSpacing: 1,
      textTransform: 'uppercase',
      color: 'var(--text)',
      marginBottom: 24,
      display: 'flex',
      alignItems: 'center',
      gap: 10
    }}>
      {icon && <i className={`ti ti-${icon}`} style={{ color: 'var(--green)', fontSize: 28 }} aria-hidden="true" />}
      {children}
    </div>
  )
}

/* ── Buttons ── */
export function Btn({ children, onClick, variant = 'primary', size = 'md', icon, disabled, style }) {
  const base = {
    border: 'none',
    borderRadius: 8,
    fontFamily: 'var(--font-display)',
    fontWeight: 700,
    letterSpacing: '0.5px',
    textTransform: 'uppercase',
    cursor: disabled ? 'not-allowed' : 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    gap: 8,
    transition: 'all 0.15s',
    opacity: disabled ? 0.5 : 1,
    ...style
  }
  const sizes = { sm: { fontSize: 13, padding: '7px 14px' }, md: { fontSize: 16, padding: '12px 24px' } }
  const variants = {
    primary: { background: 'var(--green)', color: '#0a1628' },
    outline: { background: 'transparent', color: 'var(--green)', border: '1px solid var(--border2)' },
    danger: { background: 'var(--red)', color: '#fff' },
    gold: { background: 'var(--gold)', color: '#111' },
  }
  return (
    <button onClick={disabled ? undefined : onClick} style={{ ...base, ...sizes[size], ...variants[variant] }}>
      {icon && <i className={`ti ti-${icon}`} aria-hidden="true" />}
      {children}
    </button>
  )
}

/* ── Form ── */
export function FormGroup({ label, children, full }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6, gridColumn: full ? '1 / -1' : undefined }}>
      <label style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.5px', textTransform: 'uppercase', color: 'var(--muted)' }}>
        {label}
      </label>
      {children}
    </div>
  )
}

const inputStyle = {
  background: 'var(--surface2)',
  border: '1px solid var(--border)',
  borderRadius: 8,
  color: 'var(--text)',
  fontSize: 14,
  padding: '10px 12px',
  width: '100%',
  outline: 'none',
}

export function Input({ value, onChange, placeholder, type = 'text', min, max }) {
  return (
    <input
      type={type} value={value} onChange={onChange}
      placeholder={placeholder} min={min} max={max}
      style={inputStyle}
      onFocus={e => e.target.style.borderColor = 'var(--green)'}
      onBlur={e => e.target.style.borderColor = 'var(--border)'}
    />
  )
}

export function Select({ value, onChange, children }) {
  return (
    <select value={value} onChange={onChange}
      style={{ ...inputStyle, cursor: 'pointer' }}
      onFocus={e => e.target.style.borderColor = 'var(--green)'}
      onBlur={e => e.target.style.borderColor = 'var(--border)'}
    >
      {children}
    </select>
  )
}

export function FormGrid({ children, cols = 2 }) {
  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: `repeat(${cols}, 1fr)`,
      gap: 12
    }}>
      {children}
    </div>
  )
}

/* ── Toast ── */
export function Toast({ message, visible }) {
  return (
    <div style={{
      position: 'fixed',
      bottom: 24,
      right: 24,
      background: 'var(--green)',
      color: '#0a1628',
      fontFamily: 'var(--font-display)',
      fontSize: 15,
      fontWeight: 700,
      padding: '12px 20px',
      borderRadius: 8,
      opacity: visible ? 1 : 0,
      transform: visible ? 'translateY(0)' : 'translateY(20px)',
      transition: 'all 0.3s',
      zIndex: 999,
      pointerEvents: 'none',
    }}>
      {message}
    </div>
  )
}

/* ── Loading spinner ── */
export function Spinner() {
  return (
    <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--muted)' }}>
      <i className="ti ti-loader" style={{ fontSize: 28, animation: 'spin 1s linear infinite', display: 'block', marginBottom: 8 }} />
      Loading...
      <style>{`@keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }`}</style>
    </div>
  )
}

/* ── Empty state ── */
export function EmptyState({ icon, message }) {
  return (
    <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--muted)', fontSize: 15 }}>
      <i className={`ti ti-${icon}`} style={{ fontSize: 40, display: 'block', marginBottom: 12 }} />
      {message}
    </div>
  )
}

/* ── Modal ── */
export function Modal({ open, onClose, title, children }) {
  if (!open) return null
  return (
    <div onClick={onClose} style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200
    }}>
      <div onClick={e => e.stopPropagation()} style={{
        background: 'var(--surface)',
        border: '1px solid var(--border2)',
        borderRadius: 14,
        padding: 28,
        width: '100%',
        maxWidth: 480,
        margin: '0 16px',
      }}>
        <div style={{
          fontFamily: 'var(--font-display)',
          fontSize: 22,
          fontWeight: 700,
          textTransform: 'uppercase',
          letterSpacing: '0.5px',
          color: 'var(--green)',
          marginBottom: 20,
        }}>
          {title}
        </div>
        {children}
      </div>
    </div>
  )
}

/* ── Stat card ── */
export function StatCard({ value, label }) {
  return (
    <div style={{
      background: 'var(--surface)',
      border: '1px solid var(--border)',
      borderRadius: 10,
      padding: 14,
      textAlign: 'center',
    }}>
      <div style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 800, color: 'var(--green)' }}>{value}</div>
      <div style={{ fontSize: 11, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginTop: 2 }}>{label}</div>
    </div>
  )
}
