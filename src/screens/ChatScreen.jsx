import { useState, useEffect, useRef, useCallback } from 'react'
import Avatar from '../components/Avatar.jsx'
import {
  IconBack, IconPhone, IconDots, IconSmile, IconPaperclip,
  IconCamera, IconMic, IconDoubleCheck, IconCheck,
} from '../components/Icons.jsx'
import { initialsOf, lastSeenText, timeOf } from '../data/mock.js'
import { getMessages, sendMessage, markRead, subscribeIncoming } from '../lib/api.js'
import { useAuth } from '../context/AuthContext.jsx'
import './ChatScreen.css'

const isOnline = (iso) => iso && Date.now() - new Date(iso).getTime() < 2 * 60 * 1000

export default function ChatScreen({ partner, onBack }) {
  const { session } = useAuth()
  const myId = session?.user?.id
  const [messages, setMessages] = useState([])
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(true)
  const scrollRef = useRef(null)

  const scrollToBottom = () => {
    requestAnimationFrame(() => {
      const el = scrollRef.current
      if (el) el.scrollTop = el.scrollHeight
    })
  }

  const load = useCallback(async () => {
    if (!myId) return
    try {
      const data = await getMessages(myId, partner.id)
      setMessages(data)
      await markRead(myId, partner.id)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
      scrollToBottom()
    }
  }, [myId, partner.id])

  useEffect(() => {
    load()
    if (!myId) return
    // Входящие именно от этого собеседника
    const unsub = subscribeIncoming(myId, (msg) => {
      if (msg.sender_id !== partner.id) return
      setMessages((prev) =>
        prev.some((m) => m.id === msg.id) ? prev : [...prev, msg],
      )
      markRead(myId, partner.id).catch(() => {})
      scrollToBottom()
    })
    return unsub
  }, [myId, partner.id, load])

  const handleSend = async (e) => {
    e?.preventDefault()
    const content = text.trim()
    if (!content) return
    setText('')

    // Оптимистичное сообщение
    const temp = {
      id: `temp-${Date.now()}`,
      sender_id: myId,
      recipient_id: partner.id,
      content,
      created_at: new Date().toISOString(),
      read: false,
      pending: true,
    }
    setMessages((prev) => [...prev, temp])
    scrollToBottom()

    try {
      const saved = await sendMessage(myId, partner.id, content)
      setMessages((prev) => prev.map((m) => (m.id === temp.id ? saved : m)))
    } catch (err) {
      console.error(err)
      setMessages((prev) => prev.filter((m) => m.id !== temp.id))
      setText(content)
    }
  }

  const status = isOnline(partner.last_seen) ? 'в сети' : lastSeenText(partner.last_seen)

  return (
    <div className="chat-screen">
      <header className="conv-header">
        <button className="conv-back" onClick={onBack} aria-label="Назад">
          <IconBack size={26} />
        </button>
        <Avatar color={partner.avatar_color} initials={initialsOf(partner.display_name)} size={40} />
        <div className="conv-title">
          <div className="conv-name">{partner.display_name}</div>
          <div className="conv-status">{status}</div>
        </div>
        <div className="conv-actions">
          <button aria-label="Звонок"><IconPhone size={22} /></button>
          <button aria-label="Меню"><IconDots size={22} /></button>
        </div>
      </header>

      <div className="messages" ref={scrollRef}>
        {loading ? (
          <div className="conv-empty">Загрузка…</div>
        ) : messages.length === 0 ? (
          <div className="conv-empty">
            Нет сообщений.<br />Напишите первым 👋
          </div>
        ) : (
          messages.map((m) => {
            const out = m.sender_id === myId
            return (
              <div key={m.id} className={`msg ${out ? 'out' : 'in'}`}>
                <div className="bubble">
                  <span className="bubble-text">{m.content}</span>
                  <span className="bubble-meta">
                    <span className="bubble-time">{timeOf(m.created_at)}</span>
                    {out && (
                      <span className="bubble-check">
                        {m.pending ? (
                          <IconCheck size={14} style={{ opacity: 0.5 }} />
                        ) : m.read ? (
                          <IconDoubleCheck size={16} />
                        ) : (
                          <IconCheck size={14} />
                        )}
                      </span>
                    )}
                  </span>
                </div>
              </div>
            )
          })
        )}
      </div>

      <form className="composer" onSubmit={handleSend}>
        <button type="button" className="comp-icon" aria-label="Эмодзи"><IconSmile size={26} /></button>
        <input
          className="comp-input"
          placeholder="Сообщение"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <button type="button" className="comp-icon" aria-label="Вложение"><IconPaperclip size={24} /></button>
        <button type="submit" className="comp-camera" aria-label={text.trim() ? 'Отправить' : 'Камера'}>
          {text.trim() ? <IconMic size={22} style={{ display: 'none' }} /> : <IconCamera size={22} />}
          {text.trim() && <SendArrow />}
        </button>
      </form>
    </div>
  )
}

function SendArrow() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="22" y1="2" x2="11" y2="13" />
      <polygon points="22 2 15 22 11 13 2 9 22 2" />
    </svg>
  )
}
