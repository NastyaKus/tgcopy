import { useState, useEffect, useCallback } from 'react'
import Avatar from '../components/Avatar.jsx'
import SearchBar from '../components/SearchBar.jsx'
import { IconDots, IconEdit, IconDoubleCheck, IconCheck } from '../components/Icons.jsx'
import { folders, initialsOf, timeOf } from '../data/mock.js'
import { getConversations, subscribeIncoming } from '../lib/api.js'
import { useAuth } from '../context/AuthContext.jsx'
import './ChatsScreen.css'

export default function ChatsScreen({ onOpenChat }) {
  const { session } = useAuth()
  const myId = session?.user?.id
  const [folder, setFolder] = useState(0)
  const [convos, setConvos] = useState([])
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    if (!myId) return
    try {
      setConvos(await getConversations(myId))
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }, [myId])

  useEffect(() => {
    load()
    if (!myId) return
    const unsub = subscribeIncoming(myId, () => load())
    return unsub
  }, [myId, load])

  return (
    <>
      <div className="screen">
        <div className="screen-header">
          <h1>ebagram</h1>
          <div className="header-actions">
            <button aria-label="Меню"><IconDots size={24} /></button>
          </div>
        </div>

        <SearchBar placeholder="Поиск чатов" />

        <div className="folders">
          {folders.map((f, i) => (
            <button
              key={f}
              className={`folder ${folder === i ? 'active' : ''}`}
              onClick={() => setFolder(i)}
            >
              {f}
              {i === 0 && convos.length > 0 && (
                <span className="folder-count">{convos.length}</span>
              )}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="list-empty"><span className="le-sub">Загрузка…</span></div>
        ) : convos.length === 0 ? (
          <div className="list-empty">
            <span className="le-title">Пока нет чатов</span>
            <span className="le-sub">Откройте «Контакты» и напишите кому-нибудь</span>
          </div>
        ) : (
          <div className="chat-list screen-pad-bottom">
            {convos.map((c) => {
              const outgoing = c.last.sender_id === myId
              return (
                <button
                  key={c.partnerId}
                  className="chat-row"
                  onClick={() => onOpenChat(c.profile)}
                >
                  <Avatar
                    color={c.profile.avatar_color}
                    initials={initialsOf(c.profile.display_name)}
                  />
                  <div className="chat-body">
                    <div className="chat-top">
                      <span className="chat-name row-ellipsis">
                        {c.profile.display_name}
                      </span>
                      <span className="chat-meta">
                        {outgoing && (
                          <span className="chat-check">
                            {c.last.read ? <IconDoubleCheck size={17} /> : <IconCheck size={15} />}
                          </span>
                        )}
                        <span className="chat-time">{timeOf(c.last.created_at)}</span>
                      </span>
                    </div>
                    <div className="chat-bottom">
                      <span className="chat-last row-ellipsis">
                        {outgoing ? 'Вы: ' : ''}{c.last.content}
                      </span>
                      {c.unread > 0 && <span className="chat-badge">{c.unread}</span>}
                    </div>
                  </div>
                </button>
              )
            })}
          </div>
        )}
      </div>

      <button className="fab" aria-label="Новый чат">
        <IconEdit size={26} />
      </button>
    </>
  )
}
