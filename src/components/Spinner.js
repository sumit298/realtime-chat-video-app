import React from 'react'

export default function Spinner() {
  return (
    <div style={{ position: 'fixed', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, #f0f4ff 0%, #faf5ff 50%, #f0fdff 100%)', gap: 16 }}>
      <div style={{ width: 56, height: 56, borderRadius: 18, background: 'linear-gradient(135deg,#6366f1,#06b6d4)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, boxShadow: '0 8px 32px rgba(99,102,241,0.3)' }}>💬</div>
      <div style={{ display: 'flex', gap: 6 }}>
        <div className="typing-dot" />
        <div className="typing-dot" />
        <div className="typing-dot" />
      </div>
      <p style={{ color: '#9ca3af', fontSize: 14, margin: 0 }}>Loading...</p>
    </div>
  )
}
