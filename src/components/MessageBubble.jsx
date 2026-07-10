import { useRef, useState } from 'react'
import { IconDoubleCheck, IconCheck, IconFile, IconDownload, IconReply } from './Icons.jsx'
import VoicePlayer from './VoicePlayer.jsx'
import { timeOf, isJumbo } from '../data/mock.js'

function fmtSize(bytes) {
  if (!bytes) return ''
  const kb = bytes / 1024
  if (kb < 1024) return `${Math.round(kb)} КБ`
  return `${(kb / 1024).toFixed(1)} МБ`
}

function groupReactions(reactions, myId) {
  const map = new Map()
  for (const r of reactions || []) {
    if (!map.has(r.emoji)) map.set(r.emoji, { emoji: r.emoji, count: 0, mine: false })
    const g = map.get(r.emoji)
    g.count++
    if (r.user_id === myId) g.mine = true
  }
  return [...map.values()]
}

export default function MessageBubble({
  message, out, myId, senderName, showSender, onOpenImage, onContext, onReactToggle, onReply, onJump,
}) {
  const m = message
  const reactions = groupReactions(m.reactions, myId)
  const jumbo = m.type === 'text' && !m.deleted && isJumbo(m.content)

  // Свайп-ответ (мобайл)
  const [dx, setDx] = useState(0)
  const startX = useRef(0)
  const startY = useRef(0)
  const swiping = useRef(false)

  const onTouchStart = (e) => {
    const t = e.touches[0]
    startX.current = t.clientX
    startY.current = t.clientY
    swiping.current = false
  }
  const onTouchMove = (e) => {
    const t = e.touches[0]
    const dX = t.clientX - startX.current
    const dY = t.clientY - startY.current
    if (!swiping.current && Math.abs(dX) > 10 && Math.abs(dX) > Math.abs(dY)) swiping.current = true
    if (swiping.current && dX > 0) setDx(Math.min(dX, 80))
  }
  const onTouchEnd = () => {
    if (dx > 56) onReply?.(m)
    setDx(0)
    swiping.current = false
  }

  const openMenu = (e) => { e.preventDefault(); onContext(m, e) }

  return (
    <div id={`msg-${m.id}`} className={`msg ${out ? 'out' : 'in'} ${jumbo ? 'jumbo-row' : ''}`}
      onTouchStart={onTouchStart} onTouchMove={onTouchMove} onTouchEnd={onTouchEnd}>
      <span className="swipe-reply" style={{ opacity: dx / 56 }}><IconReply size={20} /></span>
      <div className={`bubble ${jumbo ? 'jumbo' : ''}`} onContextMenu={openMenu}
        style={dx ? { transform: `translateX(${dx}px)` } : undefined}>
        {showSender && !out && !jumbo && (
          <div className="bubble-sender">{senderName}</div>
        )}

        {m.reply_to_preview && (
          <button className="bubble-reply" onClick={() => onJump?.(m.reply_to)}>
            <div className="bubble-reply-bar" />
            <div className="bubble-reply-body">
              <div className="bubble-reply-name">{m.reply_to_preview.name}</div>
              <div className="bubble-reply-text row-ellipsis">{m.reply_to_preview.text}</div>
            </div>
          </button>
        )}

        {m.deleted ? (
          <span className="bubble-text bubble-deleted">Сообщение удалено</span>
        ) : jumbo ? (
          <span className="bubble-jumbo">{m.content}</span>
        ) : m.type === 'image' ? (
          <img className="bubble-image" src={m.attachment_url} alt="" loading="lazy"
            onClick={() => onOpenImage(m.attachment_url)} />
        ) : m.type === 'voice' ? (
          <VoicePlayer url={m.attachment_url} duration={m.attachment_meta?.duration} out={out} />
        ) : m.type === 'file' ? (
          <a className="bubble-file" href={m.attachment_url} target="_blank" rel="noreferrer" download>
            <span className="bubble-file-icon"><IconFile size={22} /></span>
            <span className="bubble-file-info">
              <span className="bubble-file-name row-ellipsis">{m.attachment_meta?.name || 'Файл'}</span>
              <span className="bubble-file-size">{fmtSize(m.attachment_meta?.size)}</span>
            </span>
            <IconDownload size={20} />
          </a>
        ) : (
          <span className="bubble-text">{m.content}</span>
        )}

        <span className={`bubble-meta ${jumbo ? 'on-jumbo' : ''}`}>
          {m.edited_at && !m.deleted && <span className="bubble-edited">изм.</span>}
          <span className="bubble-time">{timeOf(m.created_at)}</span>
          {out && !m.deleted && (
            <span className="bubble-check">
              {m.pending ? <IconCheck size={14} style={{ opacity: 0.5 }} />
                : m.read_by_all ? <IconDoubleCheck size={16} /> : <IconCheck size={14} />}
            </span>
          )}
        </span>

        {reactions.length > 0 && (
          <div className="bubble-reactions">
            {reactions.map((r) => (
              <button key={r.emoji}
                className={`reaction ${r.mine ? 'mine' : ''}`}
                onClick={() => onReactToggle(m, r.emoji, r.mine)}>
                <span>{r.emoji}</span><span className="reaction-count">{r.count}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
