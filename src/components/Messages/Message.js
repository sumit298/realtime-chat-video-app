import React from 'react'
import moment from 'moment'
import ReactLinkify from 'react-linkify'
import ReactPlayer from 'react-player'

const timeFromNow = (ts) => moment(ts).calendar()
const isImageURL = (url) => url?.match(/\.(jpeg|jpg|gif|png)(\?|$)/i) != null
const isOnlyEmojis = (str) => str && /^(\p{Emoji_Presentation}|\p{Extended_Pictographic}|\s)+$/u.test(str.trim())
const getYoutubeId = (url) => {
  const m = url?.match(/^.*(youtu\.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/)
  return m && m[2].length === 11 ? m[2] : null
}

const linkDecorator = (isOwn) => (href, text, key) => (
  <a href={href} key={key} target="_blank" rel="noopener noreferrer"
    style={{ color: isOwn ? 'rgba(255,255,255,0.85)' : 'var(--accent)', textDecoration: 'underline', textUnderlineOffset: 2 }}>
    {text}
  </a>
)

export default function Message({ message, user }) {
  const isOwn   = message.user.id === user.uid
  const isImage = message.hasOwnProperty('image') && !message.hasOwnProperty('content')
  const videoId = getYoutubeId(message.content)

  if (videoId) {
    return (
      <div
        style={{ display: 'flex', alignItems: 'flex-start', gap: 12, padding: '6px 20px', flexDirection: isOwn ? 'row-reverse' : 'row' }}
        onMouseEnter={(e) => e.currentTarget.style.background = 'var(--bg-hover)'}
        onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
      >
        <img src={message.user.avatar} alt={message.user.name}
          style={{ width: 36, height: 36, borderRadius: '50%', objectFit: 'cover', flexShrink: 0, marginTop: 2, border: '2px solid var(--border)' }}
          onError={(e) => { e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(message.user.name)}&background=8b5cf6&color=fff&size=36` }} />
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: isOwn ? 'flex-end' : 'flex-start' }}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 6, flexDirection: isOwn ? 'row-reverse' : 'row' }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: isOwn ? 'var(--accent)' : 'var(--text-secondary)' }}>{message.user.name}</span>
            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{timeFromNow(message.timestamp)}</span>
          </div>
          <div style={{ width: 560, borderRadius: 12, overflow: 'hidden', boxShadow: '0 2px 12px rgba(0,0,0,0.15)' }}>
            <ReactPlayer
              url={`https://www.youtube.com/watch?v=${videoId}`}
              light={`https://img.youtube.com/vi/${videoId}/hqdefault.jpg`}
              width={560} height={315}
              controls style={{ display: 'block' }}
            />
          </div>
        </div>
      </div>
    )
  }

  const emojiOnly = isOnlyEmojis(message.content)

  const renderContent = () => {
    if (isImage)
      return <img src={message.image} alt="upload" style={{ display: 'block', maxWidth: 320, width: '100%', borderRadius: 10, marginTop: 4 }} />
    if (isImageURL(message.content))
      return <img src={message.content} alt="img" style={{ display: 'block', maxWidth: 320, width: '100%', borderRadius: 10, marginTop: 4 }} />
    return (
      <span style={{ fontSize: emojiOnly ? 36 : 15, lineHeight: emojiOnly ? 1.2 : 1.55, wordBreak: 'break-word' }}>
        {message.content}
      </span>
    )
  }

  return (
    <div
      style={{ display: 'flex', alignItems: 'flex-start', gap: 12, padding: '6px 20px', flexDirection: isOwn ? 'row-reverse' : 'row' }}
      onMouseEnter={(e) => e.currentTarget.style.background = 'var(--bg-hover)'}
      onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
    >
      <img
        src={message.user.avatar}
        alt={message.user.name}
        style={{ width: 36, height: 36, borderRadius: '50%', objectFit: 'cover', flexShrink: 0, marginTop: 2, border: '2px solid var(--border)' }}
        onError={(e) => { e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(message.user.name)}&background=8b5cf6&color=fff&size=36` }}
      />

      <div style={{ display: 'flex', flexDirection: 'column', alignItems: isOwn ? 'flex-end' : 'flex-start' }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 3, flexDirection: isOwn ? 'row-reverse' : 'row' }}>
          <span style={{ fontSize: 13, fontWeight: 600, color: isOwn ? 'var(--accent)' : 'var(--text-secondary)' }}>
            {message.user.name}
          </span>
          <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
            {timeFromNow(message.timestamp)}
          </span>
        </div>

        <div style={{
          padding: emojiOnly ? '4px 8px' : '9px 13px',
          borderRadius: isOwn ? '14px 3px 14px 14px' : '3px 14px 14px 14px',
          color: isOwn ? '#fff' : 'var(--text-primary)',
          background: isOwn ? 'var(--bubble-own-bg)' : 'var(--bubble-other-bg)',
          boxShadow: isOwn ? '0 2px 12px var(--bubble-own-shadow)' : '0 1px 3px rgba(0,0,0,0.06)',
          border: isOwn ? 'none' : '1px solid var(--border)',
          wordBreak: 'break-word',
        }}>
          <ReactLinkify componentDecorator={linkDecorator(isOwn)}>
            {renderContent()}
          </ReactLinkify>
        </div>
      </div>
    </div>
  )
}
