import React from 'react'
import { Link, useHistory } from 'react-router-dom'
import md5 from 'md5'
import firebase from '../../firebase'
import authBg from '../Assets/auth-bg.jpg'

const inputStyle = {
  width: '100%', background: 'rgba(255,255,255,0.08)', border: '1.5px solid rgba(255,255,255,0.15)',
  borderRadius: 10, padding: '11px 14px', fontSize: 15, color: '#fff', outline: 'none',
  fontFamily: 'Inter, sans-serif', display: 'block', marginBottom: 14,
}
const labelStyle = { display: 'block', fontSize: 12, fontWeight: 600, color: 'rgba(255,255,255,0.6)', marginBottom: 6, letterSpacing: '0.05em', textTransform: 'uppercase' }

export default function Register() {
  const history = useHistory()
  const [form, setForm] = React.useState({ userName: '', email: '', password: '', confirmPassword: '' })
  const [errors, setErrors] = React.useState([])
  const [loading, setLoading] = React.useState(false)
  const [userRef] = React.useState(firebase.database().ref('/users'))

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const validate = () => {
    if (!form.userName || !form.email || !form.password || !form.confirmPassword) return 'Please fill in all fields'
    if (form.password.length < 6) return 'Password must be at least 6 characters'
    if (form.password !== form.confirmPassword) return 'Passwords do not match'
    return null
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    const err = validate()
    if (err) { setErrors([{ message: err }]); return }
    setErrors([]); setLoading(true)
    try {
      const created = await firebase.auth().createUserWithEmailAndPassword(form.email, form.password)
      await created.user.updateProfile({ displayName: form.userName, photoURL: `https://www.gravatar.com/avatar/${md5(created.user.email)}?d=identicon` })
      await userRef.child(created.user.uid).set({ name: form.userName, photoUrl: created.user.photoURL })
      history.push('/login')
    } catch (err) { setErrors([{ message: err.message }]) }
    finally { setLoading(false) }
  }

  const fields = [
    { label: 'Username', name: 'userName', type: 'text', placeholder: 'Your name' },
    { label: 'Email', name: 'email', type: 'email', placeholder: 'you@example.com' },
    { label: 'Password', name: 'password', type: 'password', placeholder: '••••••••' },
    { label: 'Confirm Password', name: 'confirmPassword', type: 'password', placeholder: '••••••••' },
  ]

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
          <h1 style={{ margin: '0 0 6px', fontSize: 24, fontWeight: 800, color: '#fff', letterSpacing: '-0.02em' }}>Create account</h1>
          <p style={{ margin: 0, fontSize: 14, color: 'rgba(255,255,255,0.45)' }}>Join the conversation</p>
        </div>

        <form onSubmit={onSubmit}>
          {fields.map(({ label, name, type, placeholder }) => (
            <div key={name}>
              <label style={labelStyle}>{label}</label>
              <input type={type} name={name} value={form[name]} onChange={handleChange} placeholder={placeholder} style={inputStyle}
                onFocus={(e) => { e.target.style.borderColor = '#8b5cf6'; e.target.style.boxShadow = '0 0 0 3px rgba(139,92,246,0.2)' }}
                onBlur={(e) => { e.target.style.borderColor = 'rgba(255,255,255,0.15)'; e.target.style.boxShadow = 'none' }} />
            </div>
          ))}

          {errors.map((err, i) => <p key={i} style={{ margin: '0 0 12px', fontSize: 13, color: '#fca5a5', background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 8, padding: '8px 12px' }}>{err.message}</p>)}

          <button type="submit" disabled={loading} style={{ width: '100%', padding: '13px', borderRadius: 12, background: 'linear-gradient(135deg,#8b5cf6,#f43f5e)', color: '#fff', fontWeight: 700, fontSize: 15, border: 'none', cursor: 'pointer', opacity: loading ? 0.7 : 1, fontFamily: 'Inter, sans-serif', boxShadow: '0 4px 20px rgba(139,92,246,0.4)' }}>
            {loading ? 'Creating account...' : 'Register'}
          </button>
        </form>

        <p style={{ textAlign: 'center', fontSize: 13, color: 'rgba(255,255,255,0.4)', marginTop: 24, marginBottom: 0 }}>
          Already have an account? <Link to="/login" style={{ color: '#c4b5fd', fontWeight: 600, textDecoration: 'none' }}>Sign in</Link>
        </p>
      </div>
    </div>
  )
}
