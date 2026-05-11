import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { MdVideocam, MdDarkMode, MdLightMode } from 'react-icons/md'
import { FaGithub } from 'react-icons/fa'
import { Icon } from 'semantic-ui-react'

const iconBtn = { display: 'flex', alignItems: 'center', justifyContent: 'center', width: 32, height: 32, borderRadius: 8, color: 'var(--text-muted)', background: 'transparent', border: 'none', cursor: 'pointer', textDecoration: 'none', transition: 'background 0.12s, color 0.12s', flexShrink: 0 }

export default function MessagesHeader({
  channelName, users, searchTerm, handleSearchMessages,
  isChannelPrivate, handleStarChannel, isStarred,
}) {
  const [dark, setDark] = useState(() => localStorage.getItem('theme') === 'dark')

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : '')
    localStorage.setItem('theme', dark ? 'dark' : 'light')
  }, [dark])

  return (
    <div className="header-bar" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 20px', height: 56, flexShrink: 0 }}>

      {/* Left */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 6, letterSpacing: '-0.01em' }}>
          {channelName}
          {!isChannelPrivate && (
            <button onClick={handleStarChannel}
              style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, lineHeight: 1, marginLeft: 2, fontSize: 14 }}>
              <Icon name={isStarred ? 'star' : 'star outline'}
                style={{ color: isStarred ? '#f59e0b' : 'var(--text-muted)', margin: 0 }} />
            </button>
          )}
        </h2>
        <span style={{ fontSize: 12, color: 'var(--text-muted)', paddingLeft: 10, borderLeft: '1px solid var(--border)' }}>{users}</span>
      </div>

      {/* Right */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
        <div style={{ position: 'relative', marginRight: 4 }}>
          <input
            placeholder="Search messages..."
            value={searchTerm}
            onChange={handleSearchMessages}
            style={{ background: 'var(--bg)', border: '1.5px solid var(--border)', borderRadius: 20, padding: '6px 32px 6px 14px', fontSize: 13, color: 'var(--text-primary)', outline: 'none', width: 190, fontFamily: 'Inter, sans-serif', transition: 'border-color 0.2s, box-shadow 0.2s' }}
            onFocus={(e) => { e.target.style.borderColor = 'var(--accent)'; e.target.style.boxShadow = '0 0 0 3px var(--accent-glow)' }}
            onBlur={(e) => { e.target.style.borderColor = 'var(--border)'; e.target.style.boxShadow = 'none' }}
          />
          <svg style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', width: 14, height: 14, color: 'var(--text-muted)', pointerEvents: 'none' }} fill="currentColor" viewBox="0 0 24 24">
            <path d="M21.707 20.293L16.314 14.9C17.403 13.504 18 11.799 18 10C18 7.863 17.167 5.854 15.656 4.344C14.146 2.832 12.137 2 10 2C7.863 2 5.854 2.832 4.344 4.344C2.833 5.854 2 7.863 2 10C2 12.137 2.833 14.146 4.344 15.656C5.854 17.168 7.863 18 10 18C11.799 18 13.504 17.404 14.9 16.314L20.293 21.706L21.707 20.293ZM10 16C8.397 16 6.891 15.376 5.758 14.243C4.624 13.11 4 11.603 4 10C4 8.398 4.624 6.891 5.758 5.758C6.891 4.624 8.397 4 10 4C11.603 4 13.109 4.624 14.242 5.758C15.376 6.891 16 8.398 16 10C16 11.603 15.376 13.11 14.242 14.243C13.109 15.376 11.603 16 10 16Z" />
          </svg>
        </div>

        <button className="dark-toggle" onClick={() => setDark(d => !d)} title={dark ? 'Light mode' : 'Dark mode'}>
          {dark ? <MdLightMode size={18} /> : <MdDarkMode size={18} />}
        </button>

        <Link to="/video" target="_blank" title="Video call" style={iconBtn}
          onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--bg-hover)'; e.currentTarget.style.color = 'var(--accent)' }}
          onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-muted)' }}>
          <MdVideocam size={19} />
        </Link>

        <a href="https://github.com/sumit298/bca-project" target="_blank" rel="noopener noreferrer" title="GitHub" style={iconBtn}
          onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--bg-hover)'; e.currentTarget.style.color = 'var(--text-primary)' }}
          onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-muted)' }}>
          <FaGithub size={17} />
        </a>
      </div>
    </div>
  )
}
