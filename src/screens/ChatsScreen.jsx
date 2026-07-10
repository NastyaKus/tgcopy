import { useState } from 'react'
import Avatar from '../components/Avatar.jsx'
import SearchBar from '../components/SearchBar.jsx'
import { IconDots, IconEdit, IconMute, IconPin, IconDoubleCheck } from '../components/Icons.jsx'
import { chats, folders } from '../data/mock.js'
import './ChatsScreen.css'

export default function ChatsScreen({ onOpenChat }) {
  const [folder, setFolder] = useState(0)

  return (
    <>
      <div className="screen">
        <div className="screen-header">
          <h1>
            ebagram
            <span className="header-sticker">я ❤ вас</span>
          </h1>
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
              {i === 0 && <span className="folder-count">202</span>}
            </button>
          ))}
        </div>

        <div className="chat-list screen-pad-bottom">
          {chats.map((c) => (
            <button key={c.id} className="chat-row" onClick={() => onOpenChat(c.id)}>
              <Avatar color={c.color} initials={c.initials} icon={c.icon} />
              <div className="chat-body">
                <div className="chat-top">
                  <span className="chat-name row-ellipsis">{c.name}</span>
                  {c.muted && <span className="chat-mute"><IconMute /></span>}
                  <span className="chat-meta">
                    {c.pinned && <IconPin size={15} />}
                    {c.outgoing && (
                      <span className="chat-check">
                        <IconDoubleCheck size={17} />
                      </span>
                    )}
                    <span className="chat-time">{c.time}</span>
                  </span>
                </div>
                <div className="chat-bottom">
                  <span className="chat-last row-ellipsis">{c.last}</span>
                  {c.unread != null && (
                    <span className={`chat-badge ${c.muted ? 'muted' : ''}`}>{c.unread}</span>
                  )}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      <button className="fab" aria-label="Новый чат">
        <IconEdit size={26} />
      </button>
    </>
  )
}
