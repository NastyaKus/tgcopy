import { IconChat, IconContacts, IconSettings, IconProfile } from './Icons.jsx'
import './BottomNav.css'

const tabs = [
  { id: 'chats', label: 'Чаты', Icon: IconChat, badge: true },
  { id: 'contacts', label: 'Контакты', Icon: IconContacts },
  { id: 'settings', label: 'Настройки', Icon: IconSettings },
  { id: 'profile', label: 'Профиль', Icon: IconProfile },
]

export default function BottomNav({ active, onChange, variant = 'bottom', unread = 0 }) {
  return (
    <nav className={variant === 'rail' ? 'side-rail' : 'bottom-nav'}>
      {tabs.map(({ id, label, Icon, badge }) => {
        const on = active === id
        return (
          <button
            key={id}
            className={`nav-item ${on ? 'active' : ''}`}
            onClick={() => onChange(id)}
            title={label}
          >
            <span className="nav-icon-wrap">
              <Icon size={26} />
              {badge && unread > 0 && <span className="nav-badge">{unread > 99 ? '99+' : unread}</span>}
            </span>
            <span className="nav-label">{label}</span>
          </button>
        )
      })}
    </nav>
  )
}
