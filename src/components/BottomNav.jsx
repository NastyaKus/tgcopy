import { IconChat, IconContacts, IconSettings, IconProfile } from './Icons.jsx'
import './BottomNav.css'

const tabs = [
  { id: 'chats', label: 'Чаты', Icon: IconChat, badge: 202 },
  { id: 'contacts', label: 'Контакты', Icon: IconContacts },
  { id: 'settings', label: 'Настройки', Icon: IconSettings },
  { id: 'profile', label: 'Профиль', Icon: IconProfile },
]

export default function BottomNav({ active, onChange }) {
  return (
    <nav className="bottom-nav">
      {tabs.map(({ id, label, Icon, badge }) => {
        const on = active === id
        return (
          <button
            key={id}
            className={`nav-item ${on ? 'active' : ''}`}
            onClick={() => onChange(id)}
          >
            <span className="nav-icon-wrap">
              <Icon size={26} />
              {badge != null && <span className="nav-badge">{badge}</span>}
            </span>
            <span className="nav-label">{label}</span>
          </button>
        )
      })}
    </nav>
  )
}
