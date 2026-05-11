import React from 'react'

export default function MetaPanel({ isPrivateChannel, currentChannel, userPosts }) {
  if (isPrivateChannel || !currentChannel) return null

  return (
    <div style={{ padding: '20px 16px', color: 'var(--text-secondary)' }}>
      <p style={{ margin: '0 0 20px', fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.5 }}>{currentChannel.description}</p>

      {currentChannel.createdBy && (
        <div style={{ marginBottom: 20 }}>
          <p style={{ margin: '0 0 10px', fontSize: 11, fontWeight: 700, letterSpacing: '0.07em', textTransform: 'uppercase', color: 'var(--text-muted)' }}>Created by</p>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <img src={currentChannel.createdBy.avatar} alt={currentChannel.createdBy.name}
              style={{ width: 28, height: 28, borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--border)' }}
              onError={(e) => { e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(currentChannel.createdBy.name)}&background=8b5cf6&color=fff&size=28` }} />
            <span style={{ fontSize: 13, color: 'var(--text-secondary)', fontWeight: 500 }}>{currentChannel.createdBy.name}</span>
          </div>
        </div>
      )}

      <div style={{ height: 1, background: 'var(--border)', marginBottom: 20 }} />

      {userPosts && Object.keys(userPosts).length > 0 && (
        <div>
          <p style={{ margin: '0 0 12px', fontSize: 11, fontWeight: 700, letterSpacing: '0.07em', textTransform: 'uppercase', color: 'var(--text-muted)' }}>Top Posters</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {Object.entries(userPosts)
              .sort((a, b) => b[1].count - a[1].count)
              .slice(0, 5)
              .map(([name, val], i) => (
                <div key={name} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: 11, color: 'var(--text-muted)', width: 14, textAlign: 'right', flexShrink: 0, fontWeight: 600 }}>{i + 1}</span>
                  <img src={val.avatar} alt={name}
                    style={{ width: 26, height: 26, borderRadius: '50%', objectFit: 'cover', flexShrink: 0, border: '1.5px solid var(--border)' }}
                    onError={(e) => { e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=8b5cf6&color=fff&size=28` }} />
                  <span style={{ fontSize: 13, color: 'var(--text-secondary)', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{name}</span>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)', flexShrink: 0, fontWeight: 600 }}>{val.count}</span>
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  )
}
