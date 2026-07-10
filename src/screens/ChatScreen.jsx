import { useState, useEffect, useRef, useCallback } from 'react'
import Avatar from '../components/Avatar.jsx'
import MessageBubble from '../components/MessageBubble.jsx'
import MessageMenu from '../components/MessageMenu.jsx'
import ImageViewer from '../components/ImageViewer.jsx'
import TypingDots from '../components/TypingDots.jsx'
import ChatInfoScreen from './ChatInfoScreen.jsx'
import {
  IconBack, IconPhone, IconDots, IconSmile, IconPaperclip,
  IconCamera, IconSend, IconClose, IconReply, IconPencil, IconPin, IconImage, IconFile, IconMic,
} from '../components/Icons.jsx'
import { initialsOf, lastSeenText, timeOf } from '../data/mock.js'
import {
  getConversationMeta, getMessages, sendMessage, editMessage, deleteMessage,
  pinMessage, toggleReaction, markRead, uploadAttachment, getMessage,
  subscribeConversation, typingChannel, getConversations,
} from '../lib/api.js'
import { supabase } from '../lib/supabase.js'
import { useAuth } from '../context/AuthContext.jsx'
import { useToast } from '../components/Toast.jsx'
import './ChatScreen.css'

const EMOJI = ['😀','😂','😍','😊','😉','😎','🤔','😴','😭','😡','👍','👎','🙏','🔥','❤️','💯','🎉','👀','🥰','😅','🤣','😘','😱','🤯','✅','❌','⚡','🌟','💪','🙌']
const STICKERS = ['🔥','❤️','😂','👍','🎉','🥳','😎','🤩','😭','🙈','💩','🐱','🐶','🦄','🍕','☕','🚀','🌈','⚡','💥','🎂','🌚','👻','🤡']

const isOnline = (iso) => iso && Date.now() - new Date(iso).getTime() < 90 * 1000

function dateLabel(iso) {
  const d = new Date(iso)
  const now = new Date()
  const diffDays = Math.floor((now.setHours(0, 0, 0, 0) - new Date(iso).setHours(0, 0, 0, 0)) / 86400000)
  if (diffDays === 0) return 'Сегодня'
  if (diffDays === 1) return 'Вчера'
  return d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' })
}
const dayKey = (iso) => new Date(iso).toDateString()

export default function ChatScreen({ conversation, onBack, embedded }) {
  const { session, profile } = useAuth()
  const toast = useToast()
  const myId = session?.user?.id
  const convId = conversation.id

  const [meta, setMeta] = useState(conversation)
  const [messages, setMessages] = useState([])
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(true)
  const [menuFor, setMenuFor] = useState(null)
  const [reply, setReply] = useState(null)     // сообщение, на которое отвечаем
  const [editing, setEditing] = useState(null) // сообщение, которое правим
  const [viewImage, setViewImage] = useState(null)
  const [typingName, setTypingName] = useState(null)
  const [pinned, setPinned] = useState(null)
  const [recording, setRecording] = useState(false)
  const [showEmoji, setShowEmoji] = useState(false)
  const [pickerTab, setPickerTab] = useState('emoji')
  const [showAttach, setShowAttach] = useState(false)
  const [showInfo, setShowInfo] = useState(false)
  const [forwarding, setForwarding] = useState(null)
  const [fwdTargets, setFwdTargets] = useState([])
  const [showScrollDown, setShowScrollDown] = useState(false)

  const scrollRef = useRef(null)
  const fileRef = useRef(null)
  const imageRef = useRef(null)
  const typingChanRef = useRef(null)
  const recorderRef = useRef(null)
  const readMapRef = useRef({}) // userId -> last_read_at (для галочек)

  const scrollToBottom = () => requestAnimationFrame(() => {
    const el = scrollRef.current
    if (el) el.scrollTop = el.scrollHeight
  })

  // Обогащаем сообщения превью реплаев и статусом прочтения
  const decorate = useCallback((list) => {
    const byId = new Map(list.map((m) => [m.id, m]))
    const others = Object.entries(readMapRef.current).filter(([uid]) => uid !== myId).map(([, v]) => v)
    const minRead = others.length ? Math.min(...others.map((t) => new Date(t).getTime())) : 0
    return list.map((m) => {
      const src = m.reply_to ? byId.get(m.reply_to) : null
      return {
        ...m,
        reply_to_preview: src
          ? { name: src.sender_id === myId ? 'Вы' : (meta.members?.find((p) => p?.id === src.sender_id)?.display_name || ''), text: previewText(src) }
          : null,
        read_by_all: m.sender_id === myId && minRead > 0 && new Date(m.created_at).getTime() <= minRead,
      }
    })
  }, [myId, meta.members])

  const loadReadMap = useCallback(async () => {
    const { data } = await supabase
      .from('conversation_members')
      .select('user_id, last_read_at')
      .eq('conversation_id', convId)
    readMapRef.current = Object.fromEntries((data || []).map((r) => [r.user_id, r.last_read_at]))
  }, [convId])

  const load = useCallback(async () => {
    try {
      const [m, msgs] = await Promise.all([getConversationMeta(myId, convId), getMessages(convId)])
      setMeta(m)
      await loadReadMap()
      setMessages(decorate(msgs))
      if (m.pinnedMessageId) {
        try { setPinned(await getMessage(m.pinnedMessageId)) } catch { /* удалено */ }
      }
      await markRead(convId, myId)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
      scrollToBottom()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [myId, convId, loadReadMap])

  useEffect(() => { load() }, [load])

  // Realtime: новые/изменённые сообщения и реакции
  useEffect(() => {
    const unsub = subscribeConversation(convId, {
      onMessage: async (row) => {
        if (row.sender_id === myId) return // своё уже добавлено оптимистично
        const full = await getMessage(row.id).catch(() => row)
        setMessages((prev) => prev.some((x) => x.id === full.id) ? prev : decorate([...prev, { ...full, reactions: [] }]))
        markRead(convId, myId).catch(() => {})
        scrollToBottom()
      },
      onMessageUpdate: (row) => {
        setMessages((prev) => decorate(prev.map((m) => m.id === row.id ? { ...m, ...row } : m)))
      },
      onReaction: async () => {
        const msgs = await getMessages(convId)
        setMessages(decorate(msgs))
      },
    })
    return unsub
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [convId, myId])

  // «печатает…» через broadcast
  useEffect(() => {
    const ch = typingChannel(convId)
    ch.on('broadcast', { event: 'typing' }, ({ payload }) => {
      if (payload.userId === myId) return
      setTypingName(payload.name)
      clearTimeout(ch._t)
      ch._t = setTimeout(() => setTypingName(null), 3000)
    }).subscribe()
    typingChanRef.current = ch
    return () => { supabase.removeChannel(ch) }
  }, [convId, myId])

  const broadcastTyping = () => {
    typingChanRef.current?.send({
      type: 'broadcast', event: 'typing',
      payload: { userId: myId, name: profile?.display_name || '' },
    })
  }

  // ── Отправка ──
  const doSend = async (payload) => {
    const temp = {
      id: `temp-${Date.now()}`, conversation_id: convId, sender_id: myId,
      content: payload.content ?? null, type: payload.type ?? 'text',
      attachment_url: payload.attachment_url ?? null, attachment_meta: payload.attachment_meta ?? null,
      reply_to: payload.reply_to ?? null, created_at: new Date().toISOString(),
      deleted: false, reactions: [], pending: true,
    }
    setMessages((prev) => decorate([...prev, temp]))
    scrollToBottom()
    try {
      const saved = await sendMessage(convId, myId, payload)
      setMessages((prev) => decorate(prev.map((m) => m.id === temp.id ? saved : m)))
    } catch (e) {
      console.error(e)
      setMessages((prev) => prev.filter((m) => m.id !== temp.id))
    }
  }

  const handleSubmit = async (e) => {
    e?.preventDefault()
    const content = text.trim()
    if (!content) return
    setText('')
    if (editing) {
      const id = editing.id
      setEditing(null)
      setMessages((prev) => prev.map((m) => m.id === id ? { ...m, content, edited_at: new Date().toISOString() } : m))
      try { await editMessage(id, content) } catch (err) { console.error(err) }
      return
    }
    const replyId = reply?.id
    setReply(null)
    await doSend({ content, type: 'text', reply_to: replyId })
  }

  const handleFile = async (e, kind) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    const type = kind === 'image' ? 'image' : 'file'
    try {
      const url = await uploadAttachment(file, convId)
      await doSend({
        type, attachment_url: url,
        attachment_meta: { name: file.name, size: file.size, mime: file.type },
        reply_to: reply?.id,
      })
      setReply(null)
    } catch (err) { console.error(err); alert('Не удалось загрузить файл') }
  }

  // ── Запись голосового ──
  const toggleRecord = async () => {
    if (recording) {
      recorderRef.current?.stop()
      return
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const rec = new MediaRecorder(stream)
      const chunks = []
      const started = Date.now()
      rec.ondataavailable = (ev) => chunks.push(ev.data)
      rec.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop())
        setRecording(false)
        const blob = new Blob(chunks, { type: 'audio/webm' })
        const dur = Math.round((Date.now() - started) / 1000)
        const file = new File([blob], `voice-${Date.now()}.webm`, { type: 'audio/webm' })
        try {
          const url = await uploadAttachment(file, convId)
          await doSend({ type: 'voice', attachment_url: url, attachment_meta: { duration: dur } })
        } catch (err) { console.error(err) }
      }
      recorderRef.current = rec
      rec.start()
      setRecording(true)
    } catch { alert('Нет доступа к микрофону') }
  }

  // ── Действия меню ──
  const onAction = async (action, m) => {
    if (action === 'reply') { setReply(m); setEditing(null) }
    if (action === 'copy') navigator.clipboard?.writeText(m.content || '')
    if (action === 'edit') { setEditing(m); setReply(null); setText(m.content || '') }
    if (action === 'delete') {
      setMessages((prev) => prev.map((x) => x.id === m.id ? { ...x, deleted: true } : x))
      try { await deleteMessage(m.id) } catch (e) { console.error(e) }
    }
    if (action === 'pin') {
      setPinned(m)
      try { await pinMessage(convId, m.id) } catch (e) { console.error(e) }
    }
    if (action === 'forward') {
      setForwarding(m)
      try { setFwdTargets(await getConversations(myId)) } catch (e) { console.error(e) }
    }
  }

  const doForward = async (targetId) => {
    const m = forwarding
    setForwarding(null)
    try {
      await sendMessage(targetId, myId, {
        content: m.content, type: m.type,
        attachment_url: m.attachment_url, attachment_meta: m.attachment_meta,
      })
      toast('Переслано')
      if (targetId === convId) { const msgs = await getMessages(convId); setMessages(decorate(msgs)); scrollToBottom() }
    } catch (e) { console.error(e); toast('Не удалось переслать') }
  }

  const onReactToggle = async (m, emoji, mine) => {
    try {
      await toggleReaction(m.id, myId, emoji, mine)
      const msgs = await getMessages(convId)
      setMessages(decorate(msgs))
    } catch (e) { console.error(e) }
  }

  const jumpTo = (id) => {
    const el = document.getElementById(`msg-${id}`)
    if (!el) return
    el.scrollIntoView({ behavior: 'smooth', block: 'center' })
    el.classList.add('flash')
    setTimeout(() => el.classList.remove('flash'), 1200)
  }

  const onScroll = () => {
    const el = scrollRef.current
    if (!el) return
    setShowScrollDown(el.scrollHeight - el.scrollTop - el.clientHeight > 300)
  }

  const online = meta.type === 'dm' && isOnline(meta.partner?.last_seen)
  const headerStatus = typingName
    ? 'печатает…'
    : meta.type === 'group'
      ? `${meta.memberCount} участник(ов)`
      : online ? 'в сети' : lastSeenText(meta.partner?.last_seen)

  let lastDay = null

  return (
    <div className="chat-screen">
      <header className="conv-header">
        {!embedded && <button className="conv-back" onClick={onBack} aria-label="Назад"><IconBack size={26} /></button>}
        <button className="conv-headmain" onClick={() => setShowInfo(true)}>
          <Avatar color={meta.avatarColor} avatarUrl={meta.avatarUrl} initials={initialsOf(meta.title)} size={40} />
          <div className="conv-title">
            <div className="conv-name">{meta.title}</div>
            <div className={`conv-status ${typingName || online ? 'accent' : ''}`}>
              {typingName ? <>печатает<TypingDots inline /></> : headerStatus}
            </div>
          </div>
        </button>
        <div className="conv-actions">
          <button aria-label="Звонок" onClick={() => toast('Звонки — в следующей волне')}><IconPhone size={22} /></button>
          <button aria-label="Информация" onClick={() => setShowInfo(true)}><IconDots size={22} /></button>
        </div>
      </header>

      {pinned && !pinned.deleted && (
        <div className="pinned">
          <div className="pinned-bar" />
          <div className="pinned-text">
            <div className="pinned-title">Закреплённое сообщение</div>
            <div className="pinned-body row-ellipsis">{previewText(pinned)}</div>
          </div>
          <button onClick={() => { setPinned(null); pinMessage(convId, null).catch(() => {}) }} aria-label="Открепить">
            <IconClose size={18} />
          </button>
        </div>
      )}

      <div className="messages" ref={scrollRef} onScroll={onScroll}>
        {loading ? (
          <div className="conv-empty">Загрузка…</div>
        ) : messages.length === 0 ? (
          <div className="conv-empty">Нет сообщений.<br />Напишите первым 👋</div>
        ) : (
          messages.map((m) => {
            const showDay = dayKey(m.created_at) !== lastDay
            lastDay = dayKey(m.created_at)
            const sender = meta.members?.find((p) => p?.id === m.sender_id)
            return (
              <div key={m.id}>
                {showDay && <div className="day-sep"><span>{dateLabel(m.created_at)}</span></div>}
                <MessageBubble
                  message={m}
                  out={m.sender_id === myId}
                  myId={myId}
                  senderName={sender?.display_name}
                  showSender={meta.type === 'group'}
                  onOpenImage={setViewImage}
                  onContext={(msg) => setMenuFor(msg)}
                  onReactToggle={onReactToggle}
                  onReply={(msg) => { setReply(msg); setEditing(null) }}
                  onJump={jumpTo}
                />
              </div>
            )
          })
        )}
      </div>

      {showScrollDown && (
        <button className="scroll-down" onClick={scrollToBottom} aria-label="Вниз">
          <IconBack size={22} />
        </button>
      )}

      {(reply || editing) && (
        <div className="composer-context">
          <span className="cc-icon">{editing ? <IconPencil size={18} /> : <IconReply size={18} />}</span>
          <div className="cc-body">
            <div className="cc-title">{editing ? 'Редактирование' : `Ответ ${reply.sender_id === myId ? 'себе' : ''}`}</div>
            <div className="cc-text row-ellipsis">{previewText(editing || reply)}</div>
          </div>
          <button onClick={() => { setReply(null); setEditing(null); if (editing) setText('') }} aria-label="Отмена">
            <IconClose size={18} />
          </button>
        </div>
      )}

      {showAttach && (
        <>
          <div className="attach-backdrop" onClick={() => setShowAttach(false)} />
          <div className="attach-menu">
            <button type="button" onClick={() => { setShowAttach(false); imageRef.current?.click() }}>
              <span className="attach-ic" style={{ background: 'var(--av-purple)' }}><IconImage size={20} /></span> Фото
            </button>
            <button type="button" onClick={() => { setShowAttach(false); fileRef.current?.click() }}>
              <span className="attach-ic" style={{ background: 'var(--av-blue)' }}><IconFile size={20} /></span> Файл
            </button>
          </div>
        </>
      )}

      {showEmoji && (
        <div className="picker-panel">
          <div className="picker-tabs">
            <button type="button" className={pickerTab === 'emoji' ? 'active' : ''} onClick={() => setPickerTab('emoji')}>Эмодзи</button>
            <button type="button" className={pickerTab === 'stickers' ? 'active' : ''} onClick={() => setPickerTab('stickers')}>Стикеры</button>
          </div>
          {pickerTab === 'emoji' ? (
            <div className="emoji-picker">
              {EMOJI.map((e) => (
                <button key={e} type="button" className="emoji-cell"
                  onClick={() => { setText((t) => t + e); broadcastTyping() }}>
                  {e}
                </button>
              ))}
            </div>
          ) : (
            <div className="sticker-grid">
              {STICKERS.map((e) => (
                <button key={e} type="button" className="sticker-cell"
                  onClick={() => { setShowEmoji(false); doSend({ content: e, type: 'text' }) }}>
                  {e}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      <form className="composer" onSubmit={handleSubmit}>
        <button type="button" className={`comp-icon ${showEmoji ? 'active' : ''}`} onClick={() => setShowEmoji((v) => !v)} aria-label="Эмодзи"><IconSmile size={26} /></button>
        <input
          className="comp-input"
          placeholder={recording ? 'Идёт запись…' : 'Сообщение'}
          value={text}
          onChange={(e) => { setText(e.target.value); broadcastTyping() }}
          onFocus={() => setShowEmoji(false)}
          disabled={recording}
        />
        <button type="button" className="comp-icon" onClick={() => setShowAttach((v) => !v)} aria-label="Прикрепить"><IconPaperclip size={24} /></button>
        {text.trim() ? (
          <button type="submit" className="comp-camera" aria-label="Отправить"><IconSend size={22} /></button>
        ) : (
          <button type="button" className={`comp-camera ${recording ? 'recording' : ''}`} onClick={toggleRecord} aria-label="Голосовое">
            <IconMic size={22} />
          </button>
        )}
        <input ref={imageRef} type="file" accept="image/*" hidden onChange={(e) => handleFile(e, 'image')} />
        <input ref={fileRef} type="file" hidden onChange={(e) => handleFile(e, 'file')} />
      </form>

      {menuFor && (
        <MessageMenu
          message={menuFor}
          isMine={menuFor.sender_id === myId}
          onClose={() => setMenuFor(null)}
          onAction={onAction}
          onReact={(m, e) => onReactToggle(m, e, (m.reactions || []).some((r) => r.user_id === myId && r.emoji === e))}
        />
      )}
      {viewImage && <ImageViewer url={viewImage} onClose={() => setViewImage(null)} />}
      {showInfo && (
        <ChatInfoScreen
          meta={meta}
          onClose={() => setShowInfo(false)}
          onMetaChange={setMeta}
          onLeft={() => { setShowInfo(false); onBack?.() }}
        />
      )}
      {forwarding && (
        <div className="picker-overlay" onClick={() => setForwarding(null)}>
          <div className="picker-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="picker-head">
              <span>Переслать в…</span>
              <button onClick={() => setForwarding(null)} aria-label="Закрыть"><IconClose size={20} /></button>
            </div>
            <div className="picker-list">
              {fwdTargets.length === 0 && <div className="picker-empty">Нет доступных чатов</div>}
              {fwdTargets.map((c) => (
                <button key={c.id} className="picker-row" onClick={() => doForward(c.id)}>
                  <Avatar color={c.avatarColor} avatarUrl={c.avatarUrl} initials={initialsOf(c.title)} size={42} />
                  <div className="member-body">
                    <div className="member-name">{c.title}</div>
                    <div className="member-status">{c.type === 'group' ? 'группа' : 'личный чат'}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function previewText(m) {
  if (!m) return ''
  if (m.deleted) return 'Сообщение удалено'
  if (m.type === 'image') return '📷 Фото'
  if (m.type === 'file') return `📎 ${m.attachment_meta?.name || 'Файл'}`
  if (m.type === 'voice') return '🎤 Голосовое сообщение'
  return m.content || ''
}
