import Avatar from '../components/Avatar.jsx'
import {
  IconBack, IconPhone, IconDots, IconSmile, IconPaperclip,
  IconCamera, IconDoubleCheck, IconCheck, IconPin,
} from '../components/Icons.jsx'
import './ChatScreen.css'

export default function ChatScreen({ chat, onBack }) {
  return (
    <div className="chat-screen">
      <header className="conv-header">
        <button className="conv-back" onClick={onBack} aria-label="Назад">
          <IconBack size={26} />
        </button>
        <Avatar color={chat.color} initials={chat.initials} size={40} />
        <div className="conv-title">
          <div className="conv-name">{chat.name}</div>
          <div className="conv-status">{chat.status}</div>
        </div>
        <div className="conv-actions">
          <button aria-label="Звонок"><IconPhone size={22} /></button>
          <button aria-label="Меню"><IconDots size={22} /></button>
        </div>
      </header>

      {chat.pinned && (
        <div className="pinned">
          <div className="pinned-bar" />
          <div className="pinned-text">
            <div className="pinned-title">Закреплённое сообщение</div>
            <div className="pinned-body row-ellipsis">{chat.pinned}</div>
          </div>
          <IconPin size={18} />
        </div>
      )}

      <div className="messages">
        {chat.messages.map((m) => (
          <div key={m.id} className={`msg ${m.out ? 'out' : 'in'}`}>
            <div className="bubble">
              <span className="bubble-text">{m.text}</span>
              <span className="bubble-meta">
                <span className="bubble-time">{m.time}</span>
                {m.out && (
                  <span className="bubble-check">
                    {m.read ? <IconDoubleCheck size={16} /> : <IconCheck size={14} />}
                  </span>
                )}
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="composer">
        <button className="comp-icon" aria-label="Эмодзи"><IconSmile size={26} /></button>
        <span className="comp-placeholder">Сообщение</span>
        <button className="comp-icon" aria-label="Вложение"><IconPaperclip size={24} /></button>
        <button className="comp-camera" aria-label="Камера"><IconCamera size={22} /></button>
      </div>
    </div>
  )
}
