import React, { useEffect, useState } from 'react'
import { useDispatch } from 'react-redux'
import { setChannel as setChannelAction, setPrivateChannel } from '../../store/channels/actions'
import firebase from '../../firebase'

const itemBase = { display: 'flex', alignItems: 'center', gap: 8, padding: '7px 10px', margin: '1px 6px', borderRadius: 8, cursor: 'pointer', fontSize: 14, color: '#64748b', transition: 'background 0.12s, color 0.12s' }

export default function Starred({ currentUser }) {
  const [starredChannels, setStarredChannels] = useState([])
  const [userRef] = useState(firebase.database().ref('users'))
  const dispatch = useDispatch()

  useEffect(() => {
    userRef.child(currentUser.uid).child('starred').on('child_added', (snap) => {
      setStarredChannels((prev) => [...prev, { id: snap.key, ...snap.val() }])
    })
    userRef.child(currentUser.uid).child('starred').on('child_removed', (snap) => {
      setStarredChannels((prev) => prev.filter((c) => c.id !== snap.key))
    })
    return () => userRef.child(`${currentUser.uid}/starred`).off()
  }, [])

  if (starredChannels.length === 0) return null

  return (
    <div>
      <div style={{ padding: '14px 14px 6px', fontSize: 11, fontWeight: 700, letterSpacing: '0.07em', textTransform: 'uppercase', color: '#475569' }}>Starred</div>
      {starredChannels.map((ch) => (
        <div key={ch.id} style={itemBase}
          onClick={() => { dispatch(setPrivateChannel(false)); dispatch(setChannelAction(ch)) }}
          onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; e.currentTarget.style.color = '#cbd5e1' }}
          onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#64748b' }}>
          <span style={{ color: '#f59e0b', fontSize: 13 }}>★</span>
          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{ch.name}</span>
        </div>
      ))}
    </div>
  )
}
