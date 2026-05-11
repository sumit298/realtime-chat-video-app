import React, { useEffect } from 'react'
import { useSelector } from 'react-redux'
import SidePanel from './SidePanel'
import Messages from './Messages'
import MetaPanel from './MetaPanel'

export default function App() {
  useEffect(() => {
    if (localStorage.getItem('theme') === 'dark')
      document.documentElement.setAttribute('data-theme', 'dark')
  }, [])

  const { currentUser, currentChannel, isPrivateChannel, userPosts } =
    useSelector(({ user, channel }) => ({
      currentUser: user.currentUser,
      currentChannel: channel.currentChannel,
      isPrivateChannel: channel.private,
      userPosts: channel.userPosts,
    }))

  return (
    <div style={{ display: 'flex', height: '100vh', width: '100vw', overflow: 'hidden' }}>

      <div className="sidebar" style={{ width: 252, flexShrink: 0, height: '100%', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        <SidePanel currentUser={currentUser} />
      </div>

      <div className="chat-bg" style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden', minWidth: 0 }}>
        {currentUser && currentChannel ? (
          <Messages key={currentChannel.id} currentChannel={currentChannel} currentUser={currentUser} />
        ) : (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
            <div style={{ width: 56, height: 56, borderRadius: 16, background: 'var(--accent-grad)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26 }}>💬</div>
            <p style={{ color: 'var(--text-muted)', fontSize: 15, margin: 0 }}>Select a channel to start chatting</p>
          </div>
        )}
      </div>

      {!isPrivateChannel && currentChannel && (
        <div style={{ width: 220, flexShrink: 0, height: '100%', overflowY: 'auto', background: 'var(--bg-card)', borderLeft: '1px solid var(--border)' }}>
          <MetaPanel isPrivateChannel={isPrivateChannel} currentChannel={currentChannel} userPosts={userPosts} />
        </div>
      )}
    </div>
  )
}
