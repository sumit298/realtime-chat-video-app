import React, { useState, useEffect, useRef } from 'react'
import { v4 as uuid } from 'uuid'
import { Picker, emojiIndex } from 'emoji-mart'
import ReactGiphySearch from 'react-giphy-searchbox'
import { MdAddCircleOutline, MdGif, MdEmojiEmotions, MdSend } from 'react-icons/md'
import firebase from '../../firebase'
import UploadFileModal from './UploadFileModal'
import ProgressBar from './ProgressBar'
import 'emoji-mart/css/emoji-mart.css'
import notificationSound from '../Assets/sounds/micSound.mp3'

const iconBtn = { background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af', display: 'flex', alignItems: 'center', justifyContent: 'center', width: 34, height: 34, borderRadius: 8, flexShrink: 0, padding: 0, transition: 'background 0.12s, color 0.12s' }

export default function MessagesForm({ currentChannel, currentUser, messagesRef, isChannelPrivate }) {
  const [message, setMessage] = useState('')
  const [modal, setModal] = useState(false)
  const [storageRef] = useState(firebase.storage().ref())
  const [typingRef] = useState(firebase.database().ref('typing'))
  const [uploadTask, setUploadTask] = useState(null)
  const [percentUpload, setPercentUpload] = useState(0)
  const [uploadState, setUploadState] = useState('')
  const [pathToUpload, setPathToUpload] = useState('')
  const [emojiPicker, setEmojiPicker] = useState(false)
  const [showGifs, setShowGifs] = useState(false)
  const inputRef = useRef(null)
  const emojiPickerRef = useRef(null)
  const notificationAudio = new Audio(notificationSound)

  useEffect(() => {
    if (!emojiPicker) return
    const handler = (e) => {
      if (emojiPickerRef.current && !emojiPickerRef.current.contains(e.target)) setEmojiPicker(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [emojiPicker])

  useEffect(() => {
    if (!uploadTask) return
    uploadTask.on('state_changed',
      (snap) => setPercentUpload(Math.round((snap.bytesTransferred / snap.totalBytes) * 100)),
      () => setUploadState('ERROR'),
      () => uploadTask.snapshot.ref.getDownloadURL().then((url) => sendFileMessage(url, pathToUpload)).catch(() => setUploadState('ERROR'))
    )
    return () => { if (uploadTask) { uploadTask.cancel(); setUploadTask(null) } }
  }, [uploadTask])

  const createMessage = (file = null) => ({
    timestamp: firebase.database.ServerValue.TIMESTAMP,
    user: { id: currentUser.uid, name: currentUser.displayName, avatar: currentUser.photoURL },
    ...(file ? { image: file } : { content: message }),
  })

  const sendFileMessage = (url, filePath) => {
    messagesRef().child(filePath).push().set(createMessage(url)).then(() => setUploadState('DONE'))
  }

  const sendMessage = async () => {
    if (!message.trim()) return
    try {
      notificationAudio.play()
      await messagesRef().child(currentChannel.id).push().set(createMessage())
      await typingRef.child(currentChannel.id).child(currentUser.uid).remove()
      setMessage('')
    } catch (err) { console.error(err) }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage() }
    if (message) typingRef.child(currentChannel.id).child(currentUser.uid).set(currentUser.displayName)
    else typingRef.child(currentChannel.id).child(currentUser.uid).remove()
  }

  const colonToUnicode = (msg) => msg.replace(/:[A-Za-z0-9_+-]+:/g, (x) => {
    const key = x.replace(/:/g, '')
    const e = emojiIndex.emojis[key]
    return e?.native || x
  })

  const handleAddEmoji = (emoji) => {
    setMessage((prev) => colonToUnicode(`${prev}${emoji.native}`))
    inputRef.current?.focus()
  }

  const uploadFile = (file, metaData) => {
    setPathToUpload(currentChannel.id)
    const filePath = `${isChannelPrivate ? `chat/private/${currentChannel.id}` : 'chat/public'}/${uuid()}.jpg`
    setUploadState('UPLOADING')
    setUploadTask(storageRef.child(filePath).put(file, metaData))
  }

  const gifSelectHandler = async (gif) => {
    const url = gif.images.downsized.url
    setShowGifs(false)
    try {
      await messagesRef().child(currentChannel.id).push().set({
        timestamp: firebase.database.ServerValue.TIMESTAMP,
        user: { id: currentUser.uid, name: currentUser.displayName, avatar: currentUser.photoURL },
        content: url,
      })
    } catch (err) { console.error(err) }
    setTimeout(() => inputRef.current?.focus(), 0)
  }

  return (
    <div style={{ padding: '8px 16px 16px', flexShrink: 0, position: 'relative' }}>
      {showGifs && (
        <div style={{ position: 'absolute', bottom: '100%', left: 16, right: 16, marginBottom: 8, zIndex: 30, borderRadius: 14, overflow: 'hidden', boxShadow: '0 8px 32px rgba(0,0,0,0.15)' }}>
          <ReactGiphySearch apiKey={process.env.REACT_APP_GIF_KEY} onSelect={gifSelectHandler}
            masonryConfig={[{ columns: 3, imageWidth: 110, gutter: 5 }]} />
        </div>
      )}

      {emojiPicker && (
        <div ref={emojiPickerRef} style={{ position: 'absolute', bottom: '100%', right: 16, marginBottom: 8, zIndex: 30 }}>
          <Picker set="apple" title="" emoji="" onSelect={handleAddEmoji} />
        </div>
      )}

      <ProgressBar uploadPercent={percentUpload} uploadState={uploadState} />

      <div className="input-bar" style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '6px 8px' }}>
        <button style={iconBtn} onClick={() => setModal(true)} title="Attach file"
          onMouseEnter={(e) => { e.currentTarget.style.background = '#f3f4f6'; e.currentTarget.style.color = '#6366f1' }}
          onMouseLeave={(e) => { e.currentTarget.style.background = 'none'; e.currentTarget.style.color = '#9ca3af' }}>
          <MdAddCircleOutline size={22} />
        </button>

        <input
          ref={inputRef}
          autoFocus
          placeholder={`Message #${currentChannel?.name?.toLowerCase() || ''}`}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={handleKeyDown}
          style={{ flex: 1, background: 'transparent', border: 'none', outline: 'none', color: 'var(--text-primary)', fontSize: 15, padding: '6px 8px', fontFamily: 'Inter, sans-serif' }}
        />

        <button style={iconBtn} onClick={() => { setShowGifs(!showGifs); setEmojiPicker(false) }} title="GIF"
          onMouseEnter={(e) => { e.currentTarget.style.background = '#f3f4f6'; e.currentTarget.style.color = '#6366f1' }}
          onMouseLeave={(e) => { e.currentTarget.style.background = 'none'; e.currentTarget.style.color = '#9ca3af' }}>
          <MdGif size={24} />
        </button>

        <button style={iconBtn} onClick={() => { setEmojiPicker(!emojiPicker); setShowGifs(false) }} title="Emoji"
          onMouseEnter={(e) => { e.currentTarget.style.background = '#f3f4f6'; e.currentTarget.style.color = '#6366f1' }}
          onMouseLeave={(e) => { e.currentTarget.style.background = 'none'; e.currentTarget.style.color = '#9ca3af' }}>
          <MdEmojiEmotions size={20} />
        </button>

        <button onClick={sendMessage} disabled={!message.trim()} title="Send"
          style={{ ...iconBtn, background: message.trim() ? 'linear-gradient(135deg,#6366f1,#06b6d4)' : '#f3f4f6', color: message.trim() ? '#fff' : '#d1d5db', borderRadius: 10, cursor: message.trim() ? 'pointer' : 'not-allowed' }}>
          <MdSend size={18} />
        </button>
      </div>

      <UploadFileModal open={modal} closeModal={() => setModal(false)} uploadFile={uploadFile} />
    </div>
  )
}
