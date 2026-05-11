import React from 'react'

export default function UploadFileModal({ open, closeModal, uploadFile }) {
  const [file, setFile] = React.useState(null)
  const [error, setError] = React.useState('')

  const isFileAuthorized = (name) => /\.(jpe?g|png)$/i.test(name)

  const handleUpload = () => {
    if (!file) return
    if (!isFileAuthorized(file.name)) { setError('Only JPEG and PNG files are allowed.'); return }
    uploadFile(file, { contentType: file.type })
    setFile(null); setError(''); closeModal()
  }

  if (!open) return null

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(4px)' }}>
      <div style={{ background: '#fff', borderRadius: 18, padding: 28, width: 380, maxWidth: '95vw', boxShadow: '0 20px 60px rgba(0,0,0,0.15)' }}>
        <p style={{ margin: '0 0 18px', fontSize: 17, fontWeight: 700, color: '#111827' }}>Upload Image</p>
        <label style={{ display: 'block', cursor: 'pointer' }}>
          <div style={{ border: '2px dashed #e5e7eb', borderRadius: 12, padding: '28px 20px', textAlign: 'center', transition: 'border-color 0.15s' }}
            onMouseEnter={(e) => e.currentTarget.style.borderColor = '#6366f1'}
            onMouseLeave={(e) => e.currentTarget.style.borderColor = '#e5e7eb'}>
            <p style={{ margin: 0, fontSize: 14, color: file ? '#374151' : '#9ca3af' }}>{file ? file.name : 'Click to select a JPEG or PNG'}</p>
          </div>
          <input type="file" accept=".jpg,.jpeg,.png" style={{ display: 'none' }} onChange={(e) => { setFile(e.target.files[0]); setError('') }} />
        </label>
        {error && <p style={{ margin: '8px 0 0', fontSize: 13, color: '#ef4444' }}>{error}</p>}
        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 18 }}>
          <button onClick={handleUpload} disabled={!file} style={{ padding: '9px 20px', borderRadius: 10, background: 'linear-gradient(135deg,#6366f1,#06b6d4)', color: '#fff', fontWeight: 600, fontSize: 14, border: 'none', cursor: file ? 'pointer' : 'not-allowed', opacity: file ? 1 : 0.5 }}>Upload</button>
          <button onClick={() => { setFile(null); setError(''); closeModal() }} style={{ padding: '9px 20px', borderRadius: 10, background: '#f3f4f6', color: '#6b7280', fontSize: 14, border: 'none', cursor: 'pointer' }}>Cancel</button>
        </div>
      </div>
    </div>
  )
}
