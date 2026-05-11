import React from 'react'
import firebase from '../../firebase'
import { connect } from 'react-redux'
import { setChannel, setPrivateChannel } from '../../store/channels/actions'

const sectionLabel = { padding: '14px 14px 6px', fontSize: 11, fontWeight: 700, letterSpacing: '0.07em', textTransform: 'uppercase', color: '#64748b', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }
const itemBase = { display: 'flex', alignItems: 'center', gap: 8, padding: '7px 10px', margin: '1px 6px', borderRadius: 8, cursor: 'pointer', fontSize: 14, transition: 'background 0.12s, color 0.12s', userSelect: 'none' }

const ChannelSkeleton = () => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '7px 10px', margin: '1px 6px' }}>
    <div style={{ width: 10, height: 10, borderRadius: 3, background: 'rgba(255,255,255,0.08)' }} />
    <div style={{ height: 10, borderRadius: 4, background: 'rgba(255,255,255,0.08)', flex: 1 }} />
  </div>
)

class Channels extends React.Component {
  state = {
    activeChannel: '', user: this.props.currentUser, channel: null, channels: [],
    channelName: '', channelDetails: '',
    channelsRef: firebase.database().ref('channels'),
    messagesRef: firebase.database().ref('messages'),
    typingRef: firebase.database().ref('typing'),
    notifications: [], modal: false, firstLoad: true,
  }

  componentDidMount() { this.addListeners() }
  componentWillUnmount() { this.state.channelsRef.off() }

  addListeners = () => {
    let loaded = []
    this.state.channelsRef.on('child_added', (snap) => {
      loaded.push(snap.val())
      this.setState({ channels: loaded }, () => this.setFirstChannel())
      this.addNotificationListener(snap.key)
    })
  }

  addNotificationListener = (channelId) => {
    this.state.messagesRef.child(channelId).on('value', (snap) => {
      if (this.state.channel) this.handleNotifications(channelId, this.state.channel.id, this.state.notifications, snap)
    })
  }

  handleNotifications = (channelId, currentChannelId, notifications, snap) => {
    let index = notifications.findIndex((n) => n.id === channelId)
    if (index !== -1) {
      if (channelId !== currentChannelId) {
        const lastTotal = notifications[index].total
        if (snap.numChildren() - lastTotal > 0) notifications[index].count = snap.numChildren() - lastTotal
      }
      notifications[index].lastKnownTotal = snap.numChildren()
    } else {
      notifications.push({ id: channelId, total: snap.numChildren(), lastKnownTotal: snap.numChildren(), count: 0 })
    }
    this.setState({ notifications })
  }

  setFirstChannel = () => {
    const first = this.state.channels[0]
    if (this.state.firstLoad && this.state.channels.length > 0) {
      this.props.setChannel(first)
      this.setState({ activeChannel: first.id, channel: first })
    }
    this.setState({ firstLoad: false })
  }

  addChannel = () => {
    const { channelsRef, channelName, channelDetails, user } = this.state
    const key = channelsRef.push().key
    channelsRef.child(key).update({ id: key, name: channelName, details: channelDetails, createdBy: { name: user.displayName, avatar: user.photoURL } })
      .then(() => this.setState({ channelName: '', channelDetails: '', modal: false }))
  }

  handleSubmit = (e) => { e.preventDefault(); if (this.state.channelName && this.state.channelDetails) this.addChannel() }

  changeChannel = (channel) => {
    this.state.typingRef.child(this.state.channel?.id || '').child(this.state.user.uid).remove()
    this.clearNotifications()
    this.props.setChannel(channel)
    this.props.setPrivateChannel(false)
    this.setState({ activeChannel: channel.id, channel })
  }

  clearNotifications = () => {
    const index = this.state.notifications.findIndex((n) => n.id === this.state.channel?.id)
    if (index !== -1) {
      const updated = [...this.state.notifications]
      updated[index].total = updated[index].lastKnownTotal
      updated[index].count = 0
      this.setState({ notifications: updated })
    }
  }

  getNotificationCount = (channel) => {
    const n = this.state.notifications.find((n) => n.id === channel.id)
    return n && n.count > 0 ? n.count : null
  }

  render() {
    const { channels, modal, activeChannel } = this.state
    return (
      <div>
        <div style={sectionLabel}>
          <span>Channels</span>
          <button onClick={() => this.setState({ modal: true })} title="Add channel"
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#475569', fontSize: 20, lineHeight: 1, padding: '0 2px', transition: 'color 0.12s' }}
            onMouseEnter={(e) => e.currentTarget.style.color = '#a5b4fc'}
            onMouseLeave={(e) => e.currentTarget.style.color = '#475569'}>+</button>
        </div>

        {channels.length === 0
          ? [...Array(4)].map((_, i) => <ChannelSkeleton key={i} />)
          : channels.map((ch) => {
            const active = ch.id === activeChannel
            const count = this.getNotificationCount(ch)
            return (
              <div key={ch.id}
                style={{ ...itemBase, background: active ? 'rgba(139,92,246,0.18)' : 'transparent', color: active ? '#c4b5fd' : '#94a3b8', fontWeight: active ? 600 : 400 }}
                onClick={() => this.changeChannel(ch)}
                onMouseEnter={(e) => { if (!active) { e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; e.currentTarget.style.color = '#cbd5e1' } }}
                onMouseLeave={(e) => { if (!active) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#94a3b8' } }}>
                <span style={{ color: active ? '#a78bfa' : '#64748b', fontWeight: 700, fontSize: 15, flexShrink: 0 }}>#</span>
                <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{ch.name}</span>
                {count && <span style={{ background: '#ef4444', color: '#fff', fontSize: 10, fontWeight: 700, borderRadius: 99, minWidth: 18, height: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 4px' }}>{count}</span>}
              </div>
            )
          })}

        {modal && (
          <div style={{ position: 'fixed', inset: 0, zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(4px)' }}>
            <div style={{ background: '#fff', borderRadius: 18, padding: 28, width: 380, maxWidth: '95vw', boxShadow: '0 20px 60px rgba(0,0,0,0.15)' }}>
              <p style={{ margin: '0 0 18px', fontSize: 17, fontWeight: 700, color: '#111827' }}>New Channel</p>
              <form onSubmit={this.handleSubmit}>
                {['channelName', 'channelDetails'].map((field, i) => (
                  <input key={field}
                    placeholder={i === 0 ? 'Channel name' : 'About this channel'}
                    value={this.state[field]}
                    onChange={(e) => this.setState({ [field]: e.target.value })}
                    style={{ width: '100%', background: '#f9fafb', border: '1.5px solid #e5e7eb', borderRadius: 10, padding: '10px 14px', fontSize: 14, color: '#111827', outline: 'none', marginBottom: 12, display: 'block', fontFamily: 'Inter, sans-serif' }}
                    onFocus={(e) => e.target.style.borderColor = '#6366f1'}
                    onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                  />
                ))}
                <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 4 }}>
                  <button type="submit" style={{ padding: '9px 20px', borderRadius: 10, background: 'linear-gradient(135deg,#6366f1,#06b6d4)', color: '#fff', fontWeight: 600, fontSize: 14, border: 'none', cursor: 'pointer' }}>Create</button>
                  <button type="button" onClick={() => this.setState({ modal: false })} style={{ padding: '9px 20px', borderRadius: 10, background: '#f3f4f6', color: '#6b7280', fontSize: 14, border: 'none', cursor: 'pointer' }}>Cancel</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    )
  }
}

export default connect(null, { setChannel, setPrivateChannel })(Channels)
