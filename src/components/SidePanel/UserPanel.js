import React, { useState, useEffect } from 'react'
import AvatarEditor from 'react-avatar-editor'
import firebase from '../../firebase'

export default function UserPanel({ currentUser }) {
  const [user] = useState(currentUser)
  const [modal, setModal] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [preview, setPreview] = useState('')
  const [croppedImage, setCroppedImage] = useState('')
  const [blob, setBlob] = useState('')
  const [uploadedCroppedImage, setUploadedCroppedImage] = useState('')
  const [uploadingImage, setUploadingImage] = useState(false)
  const [storageRef] = useState(firebase.storage().ref())
  const [authUser] = useState(firebase.auth().currentUser)
  const [userRef] = useState(firebase.database().ref('users'))
  let avatarEditor

const handleInputChange = (e) => {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.readAsDataURL(file)
    reader.addEventListener('load', () => setPreview(reader.result))
  }

  const handleCropImage = () => {
    if (avatarEditor) {
      avatarEditor.getImageScaledToCanvas().toBlob((b) => {
        setCroppedImage(URL.createObjectURL(b))
        setBlob(b)
      })
    }
  }

  const uploadCroppedImage = () => {
    setUploadingImage(true)
    storageRef.child(`avatars/users/${user.uid}`).put(blob, { contentType: 'image/jpeg' }).then((snap) => {
      snap.ref.getDownloadURL().then((url) => setUploadedCroppedImage(url))
    })
  }

  useEffect(() => {
    if (uploadedCroppedImage) {
      authUser.updateProfile({ photoURL: uploadedCroppedImage }).then(() => {
        userRef.child(user.uid).update({ photoUrl: uploadedCroppedImage })
        setUploadingImage(false)
        setModal(false)
      })
    }
  }, [uploadedCroppedImage])

  return (
    <>
      {/* User row */}
      <div style={{ position: 'relative' }}>
        <button
          onClick={() => setMenuOpen((v) => !v)}
          style={{ width: '100%', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10, padding: '14px 14px 12px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}
        >
          <div style={{ position: 'relative', flexShrink: 0 }}>
            <img src={user.photoURL} alt={user.displayName}
              style={{ width: 34, height: 34, borderRadius: '50%', objectFit: 'cover', border: '2px solid rgba(99,102,241,0.4)', display: 'block' }}
              onError={(e) => { e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(user.displayName)}&background=6366f1&color=fff&size=34` }} />
            <span style={{ position: 'absolute', bottom: 0, right: 0, width: 10, height: 10, borderRadius: '50%', background: '#22c55e', border: '2px solid #0f1117' }} />
          </div>
          <div style={{ flex: 1, minWidth: 0, textAlign: 'left' }}>
            <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: '#e2e8f0', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user.displayName}</p>
            <p style={{ margin: 0, fontSize: 11, color: '#22c55e' }}>● Online</p>
          </div>
        </button>

        {menuOpen && (
          <>
            <div style={{ position: 'fixed', inset: 0, zIndex: 40 }} onClick={() => setMenuOpen(false)} />
            <div style={{ position: 'absolute', top: '100%', left: 10, zIndex: 50, background: '#1e2130', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10, boxShadow: '0 8px 32px rgba(0,0,0,0.4)', minWidth: 200, overflow: 'hidden' }}>
              <div style={{ padding: '10px 14px 8px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                <p style={{ margin: 0, fontSize: 12, color: '#64748b' }}>Signed in as</p>
                <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: '#e2e8f0' }}>{user.displayName}</p>
              </div>
              {[{ label: 'Change Avatar', action: () => { setModal(true); setMenuOpen(false) } }, { label: 'Sign Out', action: () => firebase.auth().signOut() }].map(({ label, action }) => (
                <button key={label} onClick={action}
                  style={{ width: '100%', background: 'none', border: 'none', cursor: 'pointer', padding: '10px 14px', fontSize: 14, color: '#e2e8f0', textAlign: 'left', transition: 'background 0.12s' }}
                  onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(99,102,241,0.15)'}
                  onMouseLeave={(e) => e.currentTarget.style.background = 'none'}>
                  {label}
                </button>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Avatar modal */}
      {modal && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }}>
          <div style={{ background: '#fff', borderRadius: 18, padding: 28, width: 480, maxWidth: '95vw', boxShadow: '0 20px 60px rgba(0,0,0,0.15)' }}>
            <p style={{ margin: '0 0 18px', fontSize: 17, fontWeight: 700, color: '#111827' }}>Change Avatar</p>
            <input type="file" accept="image/*" onChange={handleInputChange} style={{ display: 'block', width: '100%', fontSize: 13, color: '#6b7280', marginBottom: 16, cursor: 'pointer' }} />
            <div style={{ display: 'flex', gap: 16, justifyContent: 'center', marginBottom: 16, flexWrap: 'wrap' }}>
              {preview && <AvatarEditor ref={(n) => (avatarEditor = n)} image={preview} height={180} width={180} scale={1.2} style={{ borderRadius: 10 }} />}
              {croppedImage && <img src={croppedImage} alt="preview" style={{ width: 180, height: 180, borderRadius: 10, objectFit: 'cover' }} />}
            </div>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button onClick={handleCropImage} style={{ padding: '8px 18px', borderRadius: 10, background: '#f3f4f6', color: '#374151', fontSize: 14, border: 'none', cursor: 'pointer', fontWeight: 500 }}>Preview</button>
              {croppedImage && <button onClick={uploadCroppedImage} disabled={uploadingImage} style={{ padding: '8px 18px', borderRadius: 10, background: 'linear-gradient(135deg,#6366f1,#06b6d4)', color: '#fff', fontSize: 14, border: 'none', cursor: 'pointer', fontWeight: 600, opacity: uploadingImage ? 0.6 : 1 }}>{uploadingImage ? 'Saving...' : 'Save'}</button>}
              <button onClick={() => { setModal(false); setPreview('') }} style={{ padding: '8px 18px', borderRadius: 10, background: '#f3f4f6', color: '#6b7280', fontSize: 14, border: 'none', cursor: 'pointer' }}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
