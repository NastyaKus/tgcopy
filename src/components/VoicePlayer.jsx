import { useRef, useState } from 'react'
import { IconPlay, IconPause } from './Icons.jsx'

function fmt(sec) {
  const s = Math.max(0, Math.round(sec || 0))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

export default function VoicePlayer({ url, duration, out }) {
  const audioRef = useRef(null)
  const [playing, setPlaying] = useState(false)
  const [progress, setProgress] = useState(0)

  const toggle = () => {
    const a = audioRef.current
    if (!a) return
    if (playing) { a.pause() } else { a.play() }
    setPlaying(!playing)
  }

  return (
    <div className="voice">
      <button className={`voice-btn ${out ? 'out' : ''}`} onClick={toggle} aria-label="Воспроизвести">
        {playing ? <IconPause size={20} /> : <IconPlay size={20} />}
      </button>
      <div className="voice-wave">
        <div className="voice-track"><div className="voice-fill" style={{ width: `${progress * 100}%` }} /></div>
        <span className="voice-time">{fmt(duration)}</span>
      </div>
      <audio
        ref={audioRef}
        src={url}
        onTimeUpdate={(e) => {
          const a = e.currentTarget
          setProgress(a.duration ? a.currentTime / a.duration : 0)
        }}
        onEnded={() => { setPlaying(false); setProgress(0) }}
      />
    </div>
  )
}
