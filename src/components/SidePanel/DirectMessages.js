import React, { useState, useEffect } from 'react'
import { useDispatch } from 'react-redux'
import { setChannel, setPrivateChannel } from '../../store/channels/actions'
import firebase from '../../firebase'

function DirectMessages({ currentUser }) {
  const [users, setUsers] = useState([])
  const [userRef] = useState(firebase.database().ref('users'))
  const [connectedRef] = useState(firebase.database().ref('.info/connected'))
  const [presenceRef] = useState(firebase.database().ref('presence'))
  const [activeChannel, setActiveChannel] = useState('')
  const dispatch = useDispatch()

  useEffect(() => {
    userRef.on('child_added', (snap) => {
      if (currentUser.uid !== snap.key)
        setUsers((prev) => [...prev, { ...snap.val(), uid: snap.key, status: 'offline' }])
    })
    connectedRef.on('value', (snap) => {
      if (snap.val() === true) {
        const ref = presenceRef.child(currentUser.uid)
        ref.set(true)
        ref.onDisconnect().remove()
      }
    })
    return () => { userRef.off(); connectedRef.off() }
  }, [])

  useEffect(() => {
    const setStatus = (uid, online = true) =>
      setUsers((prev) => prev.map((u) => u.uid === uid ? { ...u, status: online ? 'online' : 'offline' } : u))
    presenceRef.on('child_added', (snap) => { if (currentUser.uid !== snap.key) setStatus(snap.key) })
    presenceRef.on('child_removed', (snap) => { if (currentUser.uid !== snap.key) setStatus(snap.key, false) })
    return () => presenceRef.off()
  }, [])

  const changeChannel = (user) => {
    const id = user.uid < currentUser.uid ? `${user.uid}/${currentUser.uid}` : `${currentUser.uid}/${user.uid}`
    dispatch(setChannel({ id, name: user.name }))
    dispatch(setPrivateChannel(true))
    setActiveChannel(user.uid)
  }

  return (
    <div>
      <div style={{ padding: '14px 14px 6px', fontSize: 11, fontWeight: 700, letterSpacing: '0.07em', textTransform: 'uppercase', color: '#475569' }}>
        Direct Messages
      </div>
      {users.map((user) => {
        const active = activeChannel === user.uid
        return (
          <div key={user.uid}
            style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '7px 10px', margin: '1px 6px', borderRadius: 8, cursor: 'pointer', fontSize: 14, transition: 'background 0.12s, color 0.12s', background: active ? 'rgba(99,102,241,0.15)' : 'transparent', color: active ? '#a5b4fc' : '#64748b', fontWeight: active ? 600 : 400 }}
            onClick={() => changeChannel(user)}
            onMouseEnter={(e) => { if (!active) { e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; e.currentTarget.style.color = '#cbd5e1' } }}
            onMouseLeave={(e) => { if (!active) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#64748b' } }}>
            <div style={{ position: 'relative', flexShrink: 0 }}>
              <img src={user.photoUrl} alt={user.name}
                style={{ width: 26, height: 26, borderRadius: '50%', objectFit: 'cover' }}
                onError={(e) => { e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=6366f1&color=fff&size=28` }} />
              <span style={{ position: 'absolute', bottom: -1, right: -1, width: 9, height: 9, borderRadius: '50%', background: user.status === 'online' ? '#22c55e' : '#374151', border: '2px solid #0f1117' }} />
            </div>
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}>{user.name}</span>
          </div>
        )
      })}
    </div>
  )
}

export default React.memo(DirectMessages)
