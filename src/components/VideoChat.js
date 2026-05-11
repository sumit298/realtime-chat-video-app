import React, { useRef, useState } from 'react'
import connectSound from './Assets/sounds/connectSound.mp3'
import disconnectSound from './Assets/sounds/disconnectSound.mp3'
import firebase from '../firebase'
import { MdVideocam, MdVideocamOff, MdCallEnd, MdMic, MdMicOff, MdContentCopy, MdCheck } from 'react-icons/md'

const firestore = firebase.firestore()
const servers = {
  iceServers: [{ urls: ['stun:stun1.l.google.com:19302', 'stun:stun2.l.google.com:19302'] }],
  iceCandidatePoolSize: 10,
}

let pc, localStream, remoteStream

export default function VideoChat() {
  const localVideoRef  = useRef(null)
  const remoteVideoRef = useRef(null)
  const [step, setStep] = useState('idle') // idle | ready | incall
  const [callID, setCallID] = useState('')
  const [copied, setCopied] = useState(false)
  const [micOn, setMicOn] = useState(true)
  const [camOn, setCamOn] = useState(true)
  const connectAudio    = new Audio(connectSound)
  const disconnectAudio = new Audio(disconnectSound)

  const startCamera = async () => {
    pc = new RTCPeerConnection(servers)
    localStream  = await navigator.mediaDevices.getUserMedia({ video: true, audio: true })
    remoteStream = new MediaStream()
    localStream.getTracks().forEach(t => pc.addTrack(t, localStream))
    pc.ontrack = e => e.streams[0].getTracks().forEach(t => remoteStream.addTrack(t))
    localVideoRef.current.srcObject  = localStream
    localVideoRef.current.muted      = true
    remoteVideoRef.current.srcObject = remoteStream
    setStep('ready')
  }

  const createCall = async () => {
    const callDoc         = firestore.collection('calls').doc()
    const offerCandidates = callDoc.collection('offerCandidates')
    const answerCandidates = callDoc.collection('answerCandidates')
    setCallID(callDoc.id)
    pc.onicecandidate = e => e.candidate && offerCandidates.add(e.candidate.toJSON())
    const offer = await pc.createOffer()
    await pc.setLocalDescription(offer)
    await callDoc.set({ offer: { sdp: offer.sdp, type: offer.type } })
    callDoc.onSnapshot(snap => {
      const data = snap.data()
      if (!pc.currentRemoteDescription && data?.answer)
        pc.setRemoteDescription(new RTCSessionDescription(data.answer))
    })
    answerCandidates.onSnapshot(snap =>
      snap.docChanges().forEach(c => {
        if (c.type === 'added') pc.addIceCandidate(new RTCIceCandidate(c.doc.data()))
      })
    )
    setStep('incall')
  }

  const answerCall = async () => {
    const callDoc = firestore.collection('calls').doc(callID)
    const result  = await callDoc.get()
    if (!result.exists) { alert('Invalid call ID'); return }
    const answerCandidates = callDoc.collection('answerCandidates')
    const offerCandidates  = callDoc.collection('offerCandidates')
    pc.onicecandidate = e => e.candidate && answerCandidates.add(e.candidate.toJSON())
    const callData = result.data()
    await pc.setRemoteDescription(new RTCSessionDescription(callData.offer))
    const answer = await pc.createAnswer()
    await pc.setLocalDescription(answer)
    await callDoc.update({ answer: { type: answer.type, sdp: answer.sdp } })
    offerCandidates.onSnapshot(snap =>
      snap.docChanges().forEach(c => {
        if (c.type === 'added') pc.addIceCandidate(new RTCIceCandidate(c.doc.data()))
      })
    )
    connectAudio.play()
    setStep('incall')
  }

  const hangUp = () => {
    localStream?.getTracks().forEach(t => t.stop())
    remoteStream?.getTracks().forEach(t => t.stop())
    pc?.close(); pc = null
    localVideoRef.current.srcObject  = null
    remoteVideoRef.current.srcObject = null
    disconnectAudio.play()
    setCallID(''); setStep('idle'); setMicOn(true); setCamOn(true)
  }

  const toggleMic = () => {
    if (!localStream) return
    localStream.getAudioTracks().forEach(t => { t.enabled = !t.enabled })
    setMicOn(m => !m)
  }

  const toggleCam = () => {
    if (!localStream) return
    localStream.getVideoTracks().forEach(t => { t.enabled = !t.enabled })
    setCamOn(c => !c)
  }

  const copyID = () => {
    navigator.clipboard.writeText(callID)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div style={{ position: 'relative', width: '100vw', height: '100vh', background: '#0d0d0d', overflow: 'hidden', fontFamily: 'Inter, sans-serif' }}>

      {/* Remote video — full screen */}
      <video ref={remoteVideoRef} autoPlay playsInline
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', background: '#111' }} />

      {/* Placeholder when no remote */}
      {step !== 'incall' && (
        <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
          <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'rgba(139,92,246,0.15)', border: '2px solid rgba(139,92,246,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <MdVideocam size={36} color="rgba(139,92,246,0.6)" />
          </div>
          <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: 15, margin: 0 }}>
            {step === 'idle' ? 'Start your camera to begin' : 'Waiting for someone to join...'}
          </p>
        </div>
      )}

      {/* Local video — PiP bottom-right */}
      <div style={{ position: 'absolute', bottom: 100, right: 24, width: 200, height: 130, borderRadius: 16, overflow: 'hidden', boxShadow: '0 8px 32px rgba(0,0,0,0.6)', border: '2px solid rgba(255,255,255,0.1)', background: '#1a1a1a' }}>
        <video ref={localVideoRef} autoPlay playsInline muted
          style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        <span style={{ position: 'absolute', bottom: 8, left: 10, fontSize: 11, color: 'rgba(255,255,255,0.6)', fontWeight: 600, letterSpacing: '0.05em' }}>YOU</span>
      </div>

      {/* Call ID bar — top center, only when in ready/incall */}
      {step !== 'idle' && (
        <div style={{ position: 'absolute', top: 20, left: '50%', transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 8, background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(12px)', borderRadius: 12, padding: '8px 14px', border: '1px solid rgba(255,255,255,0.08)' }}>
          <input
            placeholder="Paste call ID to answer..."
            value={callID}
            onChange={e => setCallID(e.target.value)}
            style={{ background: 'transparent', border: 'none', outline: 'none', color: '#fff', fontSize: 13, width: 260, fontFamily: 'Inter, sans-serif' }}
          />
          {callID && (
            <button onClick={copyID} title="Copy ID"
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: copied ? '#4ade80' : 'rgba(255,255,255,0.5)', display: 'flex', padding: 0 }}>
              {copied ? <MdCheck size={16} /> : <MdContentCopy size={16} />}
            </button>
          )}
        </div>
      )}

      {/* Control bar — bottom center */}
      <div style={{ position: 'absolute', bottom: 28, left: '50%', transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 10, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(16px)', borderRadius: 999, padding: '10px 20px', border: '1px solid rgba(255,255,255,0.08)' }}>

        {step === 'idle' && (
          <Btn onClick={startCamera} color="#8b5cf6" title="Start Camera">
            <MdVideocam size={20} />
          </Btn>
        )}

        {step === 'ready' && (
          <>
            <Btn onClick={createCall} color="#22c55e" title="Create Call">
              <MdVideocam size={20} />
              <span style={{ fontSize: 13, fontWeight: 600 }}>New Call</span>
            </Btn>
            <Btn onClick={answerCall} color="#8b5cf6" title="Answer Call">
              <MdVideocam size={20} />
              <span style={{ fontSize: 13, fontWeight: 600 }}>Answer</span>
            </Btn>
          </>
        )}

        {step !== 'idle' && (
          <>
            <Btn onClick={toggleMic} color={micOn ? 'rgba(255,255,255,0.15)' : '#ef4444'} title={micOn ? 'Mute' : 'Unmute'}>
              {micOn ? <MdMic size={20} /> : <MdMicOff size={20} />}
            </Btn>
            <Btn onClick={toggleCam} color={camOn ? 'rgba(255,255,255,0.15)' : '#ef4444'} title={camOn ? 'Stop video' : 'Start video'}>
              {camOn ? <MdVideocam size={20} /> : <MdVideocamOff size={20} />}
            </Btn>
          </>
        )}

        {step !== 'idle' && (
          <Btn onClick={hangUp} color="#ef4444" title="Hang Up">
            <MdCallEnd size={20} />
          </Btn>
        )}
      </div>
    </div>
  )
}

function Btn({ onClick, color, title, children }) {
  return (
    <button onClick={onClick} title={title}
      style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 14px', borderRadius: 999, background: color, border: 'none', cursor: 'pointer', color: '#fff', transition: 'opacity 0.15s', fontFamily: 'Inter, sans-serif' }}
      onMouseEnter={e => e.currentTarget.style.opacity = '0.8'}
      onMouseLeave={e => e.currentTarget.style.opacity = '1'}>
      {children}
    </button>
  )
}
