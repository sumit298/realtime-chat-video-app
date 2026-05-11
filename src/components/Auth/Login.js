import React from 'react'
import { Link, useHistory } from 'react-router-dom'
import firebase, { signInWithGoogle } from '../../firebase'
import authBg from '../Assets/auth-bg.jpg'

const inputStyle = {
  width: '100%', background: 'rgba(255,255,255,0.08)', border: '1.5px solid rgba(255,255,255,0.15)',
  borderRadius: 10, padding: '11px 14px', fontSize: 15, color: '#fff', outline: 'none',
  fontFamily: 'Inter, sans-serif', display: 'block', marginBottom: 14,
}
const labelStyle = { display: 'block', fontSize: 12, fontWeight: 600, color: 'rgba(255,255,255,0.6)', marginBottom: 6, letterSpacing: '0.05em', textTransform: 'uppercase' }

export default function Login() {
  const history = useHistory()
  const [form, setForm] = React.useState({ email: '', password: '' })
  const [errors, setErrors] = React.useState([])
  const [loading, setLoading] = React.useState(false)

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const onSubmit = async (e) => {
    e.preventDefault()
    if (!form.email || !form.password) { setErrors([{ message: 'Please fill in all fields' }]); return }
    setErrors([]); setLoading(true)
    try { await firebase.auth().signInWithEmailAndPassword(form.email, form.password); history.push('/') }
    catch (err) { setErrors([{ message: err.message }]) }
    finally { setLoading(false) }
  }

  const handleGoogle = async () => {
    try { await signInWithGoogle(); history.push('/') }
    catch (err) { setErrors([{ message: err.message }]) }
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden' }}>
      {/* Full background image */}
      <div style={{ position: 'fixed', inset: 0, backgroundImage: `url(${authBg})`, backgroundSize: 'cover', backgroundPosition: 'center', filter: 'brightness(0.45)', zIndex: 0 }} />
      {/* Accent overlay */}
      <div style={{ position: 'fixed', inset: 0, background: 'linear-gradient(135deg, rgba(139,92,246,0.35) 0%, rgba(244,63,94,0.2) 100%)', zIndex: 1 }} />

      {/* Card */}
      <div style={{ position: 'relative', zIndex: 2, background: 'rgba(15,15,20,0.7)', backdropFilter: 'blur(24px)', WebkitBackdropFilter: 'blur(24px)', borderRadius: 24, padding: '40px 36px', width: '100%', maxWidth: 500, margin: '0 16px', border: '1px solid rgba(255,255,255,0.1)', boxShadow: '0 24px 64px rgba(0,0,0,0.5)' }}>

        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ width: 54, height: 54, borderRadius: 16, background: 'linear-gradient(135deg,#8b5cf6,#f43f5e)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26, margin: '0 auto 16px', boxShadow: '0 8px 24px rgba(139,92,246,0.4)' }}>💬</div>
          <h1 style={{ margin: '0 0 6px', fontSize: 24, fontWeight: 800, color: '#fff', letterSpacing: '-0.02em' }}>Welcome back</h1>
          <p style={{ margin: 0, fontSize: 14, color: 'rgba(255,255,255,0.45)' }}>Sign in to your account</p>
        </div>

        <form onSubmit={onSubmit}>
          <label style={labelStyle}>Email</label>
          <input type="email" name="email" value={form.email} onChange={handleChange} placeholder="you@example.com" style={inputStyle}
            onFocus={(e) => { e.target.style.borderColor = '#8b5cf6'; e.target.style.boxShadow = '0 0 0 3px rgba(139,92,246,0.2)' }}
            onBlur={(e) => { e.target.style.borderColor = 'rgba(255,255,255,0.15)'; e.target.style.boxShadow = 'none' }} />

          <label style={labelStyle}>Password</label>
          <input type="password" name="password" value={form.password} onChange={handleChange} placeholder="••••••••" style={inputStyle}
            onFocus={(e) => { e.target.style.borderColor = '#8b5cf6'; e.target.style.boxShadow = '0 0 0 3px rgba(139,92,246,0.2)' }}
            onBlur={(e) => { e.target.style.borderColor = 'rgba(255,255,255,0.15)'; e.target.style.boxShadow = 'none' }} />

          <div style={{ textAlign: 'right', marginTop: -8, marginBottom: 16 }}>
            <Link to="/forget-password" style={{ fontSize: 13, color: '#c4b5fd', textDecoration: 'none' }}>Forgot password?</Link>
          </div>

          {errors.map((err, i) => <p key={i} style={{ margin: '0 0 12px', fontSize: 13, color: '#fca5a5', background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 8, padding: '8px 12px' }}>{err.message}</p>)}

          <button type="submit" disabled={loading} style={{ width: '100%', padding: '13px', borderRadius: 12, background: 'linear-gradient(135deg,#8b5cf6,#f43f5e)', color: '#fff', fontWeight: 700, fontSize: 15, border: 'none', cursor: 'pointer', marginBottom: 12, opacity: loading ? 0.7 : 1, fontFamily: 'Inter, sans-serif', boxShadow: '0 4px 20px rgba(139,92,246,0.4)' }}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
            <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.1)' }} />
            <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.3)' }}>or</span>
            <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.1)' }} />
          </div>

          <button type="button" onClick={handleGoogle} style={{ width: '100%', padding: '11px', borderRadius: 12, background: 'rgba(255,255,255,0.08)', color: '#fff', fontWeight: 600, fontSize: 14, border: '1.5px solid rgba(255,255,255,0.12)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, fontFamily: 'Inter, sans-serif' }}>
            <svg width="18" height="18" viewBox="0 0 24 24"><path fill="#EA4335" d="M5.266 9.765A7.077 7.077 0 0 1 12 4.909c1.69 0 3.218.6 4.418 1.582L19.91 3C17.782 1.145 15.055 0 12 0 7.27 0 3.198 2.698 1.24 6.65l4.026 3.115Z"/><path fill="#34A853" d="M16.04 18.013c-1.09.703-2.474 1.078-4.04 1.078a7.077 7.077 0 0 1-6.723-4.823l-4.04 3.067A11.965 11.965 0 0 0 12 24c2.933 0 5.735-1.043 7.834-3l-3.793-2.987Z"/><path fill="#4A90E2" d="M19.834 21c2.195-2.048 3.62-5.096 3.62-9 0-.71-.109-1.473-.272-2.182H12v4.637h6.436c-.317 1.559-1.17 2.766-2.395 3.558L19.834 21Z"/><path fill="#FBBC05" d="M5.277 14.268A7.12 7.12 0 0 1 4.909 12c0-.782.125-1.533.357-2.235L1.24 6.65A11.934 11.934 0 0 0 0 12c0 1.92.445 3.73 1.237 5.335l4.04-3.067Z"/></svg>
            Continue with Google
          </button>
        </form>

        <p style={{ textAlign: 'center', fontSize: 13, color: 'rgba(255,255,255,0.4)', marginTop: 24, marginBottom: 0 }}>
          No account? <Link to="/register" style={{ color: '#c4b5fd', fontWeight: 600, textDecoration: 'none' }}>Register</Link>
        </p>
      </div>
    </div>
  )
}
