import React from 'react'
import UserPanel from './UserPanel'
import Starred from './Starred'
import Channels from './Channels'
import DirectMessages from './DirectMessages'

export default function SidePanel({ currentUser }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflowY: 'auto', overflowX: 'hidden' }}>
      <UserPanel currentUser={currentUser} />
      <div style={{ height: 1, background: 'rgba(255,255,255,0.06)', margin: '4px 0' }} />
      <Starred currentUser={currentUser} />
      <Channels currentUser={currentUser} />
      <div style={{ height: 1, background: 'rgba(255,255,255,0.06)', margin: '4px 0' }} />
      <DirectMessages currentUser={currentUser} />
    </div>
  )
}
