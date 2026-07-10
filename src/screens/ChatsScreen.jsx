import { useState, useEffect, useCallback, useMemo } from 'react'
import Avatar from '../components/Avatar.jsx'
import { IconSearch, IconDots, IconEdit, IconDoubleCheck, IconCheck } from '../components/Icons.jsx'
import { folders, initialsOf, timeOf } from '../data/mock.js'
import { getConversations, subscribeMyMessages, searchMessages } from '../lib/api.js'
import { useAuth } from '../context/AuthContext.jsx'
import { useToast } from '../components/Toast.jsx'
import './ChatsScreen.css'

function previewText(m, myId) {
  if (!m) return ''
  const prefix = m.sender_id === myId ? 'Вы: ' : ''
  if (m.deleted) return prefix + 'Сообщение удалено'
  if (m.type === 'image') return prefix + '📷 Фото'
  if (m.type === 'file') return prefix + '📎 Файл'
  if (m.type === 'voice') return prefix + '🎤 Голосовое'
  return prefix + (m.content || '')
}

export default function ChatsScreen({ onOpenChat, onNewChat, activeId, onUnreadChange }) {
  const { session } = useAuth()
  const toast = useToast()
  const myId = session?.user?.id
  const [folder, setFolder] = useState(0)
  const [convos, setConvos] = useState([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')
  const [msgResults, setMsgResults] = useState([])

  const load = useCallback(async () => {
    if (!myId) return
    try {
      const data = await getConversations(myId)
      setConvos(data)
      onUnreadChange?.(data.reduce((s, c) => s + (c.unread || 0), 0))
    }
    catch (e) { console.error(e) }
    finally { setLoading(false) }
  }, [myId, onUnreadChange])

  useEffect(() => {
    load()
    if (!myId) return
    const unsub = subscribeMyMessages(() => load())
    return unsub
  }, [myId, load])

  // Поиск: фильтр бесед + поиск по сообщениям (debounce)
  useEffect(() => {
    if (!query.trim()) { setMsgResults([]); return }
    const t = setTimeout(async () => {
      try { setMsgResults(await searchMessages(myId, query)) } catch (e) { console.error(e) }
    }, 300)
    return () => clearTimeout(t)
  }, [query, myId])

  const filtered = useMemo(() => {
    let list = convos
    if (folder === 1) list = list.filter((c) => c.type === 'dm')
    else if (folder === 2) list = list.filter((c) => c.type === 'group')
    else if (folder === 3) list = list.filter((c) => c.unread > 0)
    if (query.trim()) {
      const q = query.toLowerCase()
      list = list.filter((c) => c.title.toLowerCase().includes(q))
    }
    return list
  }, [convos, query, folder])

  return (
    <>
      <div className="screen">
        <div className="screen-header">
          <h1>ebagram</h1>
          <div className="header-actions">
            <button aria-label="Меню" onClick={() => toast('Меню — в следующей волне')}><IconDots size={24} /></button>
          </div>
        </div>

        <div className="searchbar chats-search">
          <IconSearch size={20} />
          <input className="chats-search-input" placeholder="Поиск чатов и сообщений"
            value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>

        {!query && (
          <div className="folders">
            {folders.map((f, i) => (
              <button key={f} className={`folder ${folder === i ? 'active' : ''}`} onClick={() => setFolder(i)}>
                {f}
                {i === 0 && convos.length > 0 && <span className="folder-count">{convos.length}</span>}
              </button>
            ))}
          </div>
        )}

        {loading ? (
          <div className="list-empty"><span className="le-sub">Загрузка…</span></div>
        ) : filtered.length === 0 && msgResults.length === 0 ? (
          <div className="list-empty">
            <span className="le-title">{query ? 'Ничего не найдено' : 'Пока нет чатов'}</span>
            {!query && <span className="le-sub">Откройте «Контакты» и напишите кому-нибудь</span>}
          </div>
        ) : (
          <div className="chat-list screen-pad-bottom">
            {filtered.map((c) => {
              const outgoing = c.last?.sender_id === myId
              return (
                <button key={c.id} className={`chat-row ${c.id === activeId ? 'active' : ''}`} onClick={() => onOpenChat(c)}>
                  <Avatar color={c.avatarColor} avatarUrl={c.avatarUrl} initials={initialsOf(c.title)} />
                  <div className="chat-body">
                    <div className="chat-top">
                      <span className="chat-name row-ellipsis">{c.title}</span>
                      <span className="chat-meta">
                        {outgoing && !c.last?.deleted && (
                          <span className="chat-check"><IconDoubleCheck size={17} /></span>
                        )}
                        <span className="chat-time">{c.last ? timeOf(c.last.created_at) : ''}</span>
                      </span>
                    </div>
                    <div className="chat-bottom">
                      <span className="chat-last row-ellipsis">{previewText(c.last, myId)}</span>
                      {c.unread > 0 && <span className="chat-badge">{c.unread}</span>}
                    </div>
                  </div>
                </button>
              )
            })}

            {query && msgResults.length > 0 && (
              <>
                <div className="search-section">Сообщения</div>
                {msgResults.map((m) => {
                  const conv = convos.find((c) => c.id === m.conversation_id)
                  return (
                    <button key={m.id} className="chat-row" onClick={() => conv && onOpenChat(conv)}>
                      <Avatar color={conv?.avatarColor} avatarUrl={conv?.avatarUrl} initials={initialsOf(conv?.title || '?')} />
                      <div className="chat-body">
                        <div className="chat-top">
                          <span className="chat-name row-ellipsis">{conv?.title || 'Чат'}</span>
                          <span className="chat-time">{timeOf(m.created_at)}</span>
                        </div>
                        <div className="chat-bottom">
                          <span className="chat-last row-ellipsis">{m.content}</span>
                        </div>
                      </div>
                    </button>
                  )
                })}
              </>
            )}
          </div>
        )}
      </div>

      <button className="fab" aria-label="Новый чат" onClick={onNewChat}><IconEdit size={26} /></button>
    </>
  )
}
