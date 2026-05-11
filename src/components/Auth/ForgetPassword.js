import React from 'react'
import { Link } from 'react-router-dom'
import firebase from '../../firebase'

export default function ForgetPassword() {
  const [email, setEmail] = React.useState('')
  const [errors, setErrors] = React.useState([])
  const [success, setSuccess] = React.useState('')
  const [loading, setLoading] = React.useState(false)

  const onSubmit = async (e) => {
    e.preventDefault()
    if (!email) { setErrors([{ message: 'Please enter your email' }]); return }
    setErrors([]); setLoading(true)
    try { await firebase.auth().sendPasswordResetEmail(email); setSuccess('Check your inbox for a reset link!'); setEmail('') }
    catch (err) { setErrors([{ message: err.message }]) }
    finally { setLoading(false) }
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, #f0f4ff 0%, #faf5ff 50%, #f0fdff 100%)' }}>
      <div style={{ background: '#fff', borderRadius: 20, padding: '36px 32px', width: '100%', maxWidth: 400, margin: '0 16px', boxShadow: '0 4px 40px rgba(0,0,0,0.08)', border: '1px solid #f3f4f6' }}>
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div style={{ width: 52, height: 52, borderRadius: 16, background: 'linear-gradient(135deg,#6366f1,#06b6d4)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, margin: '0 auto 14px' }}>🔑</div>
          <h1 style={{ margin: '0 0 4px', fontSize: 22, fontWeight: 800, color: '#111827', letterSpacing: '-0.02em' }}>Reset password</h1>
          <p style={{ margin: 0, fontSize: 14, color: '#6b7280' }}>We'll send you a reset link</p>
        </div>
        <form onSubmit={onSubmit}>
          <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 6, letterSpacing: '0.03em', textTransform: 'uppercase' }}>Email</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com"
            style={{ width: '100%', background: '#f9fafb', border: '1.5px solid #e5e7eb', borderRadius: 10, padding: '11px 14px', fontSize: 15, color: '#111827', outline: 'none', fontFamily: 'Inter, sans-serif', display: 'block', marginBottom: 16 }}
            onFocus={(e) => { e.target.style.borderColor = '#6366f1'; e.target.style.boxShadow = '0 0 0 3px rgba(99,102,241,0.1)' }}
            onBlur={(e) => { e.target.style.borderColor = '#e5e7eb'; e.target.style.boxShadow = 'none' }} />
          {errors.map((err, i) => <p key={i} style={{ margin: '0 0 12px', fontSize: 13, color: '#ef4444', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 8, padding: '8px 12px' }}>{err.message}</p>)}
          {success && <p style={{ margin: '0 0 12px', fontSize: 13, color: '#16a34a', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 8, padding: '8px 12px' }}>{success}</p>}
          <button type="submit" disabled={loading} style={{ width: '100%', padding: '12px', borderRadius: 12, background: 'linear-gradient(135deg,#6366f1,#06b6d4)', color: '#fff', fontWeight: 700, fontSize: 15, border: 'none', cursor: 'pointer', opacity: loading ? 0.7 : 1, fontFamily: 'Inter, sans-serif' }}>
            {loading ? 'Sending...' : 'Send Reset Link'}
          </button>
        </form>
        <p style={{ textAlign: 'center', fontSize: 13, color: '#6b7280', marginTop: 20, marginBottom: 0 }}>
          <Link to="/login" style={{ color: '#6366f1', fontWeight: 600, textDecoration: 'none' }}>← Back to login</Link>
        </p>
      </div>
    </div>
  )
}
