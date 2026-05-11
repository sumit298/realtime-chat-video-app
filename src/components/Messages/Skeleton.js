import React from 'react'

export default function Skeleton() {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, padding: '8px 20px' }}>
      <div className="skeleton-shimmer" style={{ width: 36, height: 36, borderRadius: '50%', flexShrink: 0 }} />
      <div style={{ flex: 1, paddingTop: 4 }}>
        <div className="skeleton-shimmer" style={{ height: 12, width: 100, marginBottom: 8 }} />
        <div className="skeleton-shimmer" style={{ height: 12, width: '70%', marginBottom: 6 }} />
        <div className="skeleton-shimmer" style={{ height: 12, width: '50%' }} />
      </div>
    </div>
  )
}
