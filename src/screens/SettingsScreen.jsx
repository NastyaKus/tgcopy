import Avatar from '../components/Avatar.jsx'
import {
  IconSearch, IconDots, IconCamera, IconChevron, IconProfile,
  IconChat, IconLock, IconBell, IconData, IconFolder, IconDevices,
} from '../components/Icons.jsx'
import { me, settingsGroups } from '../data/mock.js'
import './SettingsScreen.css'

const groupIcons = {
  user: IconProfile,
  chat: IconChat,
  lock: IconLock,
  bell: IconBell,
  data: IconData,
  folder: IconFolder,
  devices: IconDevices,
}

export default function SettingsScreen() {
  return (
    <div className="screen">
      <div className="screen-header settings-header">
        <div className="header-actions">
          <button aria-label="Поиск"><IconSearch size={24} /></button>
          <button aria-label="Меню"><IconDots size={24} /></button>
        </div>
      </div>

      <div className="settings-hero">
        <div className="settings-avatar-wrap">
          <Avatar color={me.avatarColor} initials={me.initials} size={96} />
          <span className="avatar-camera"><IconCamera size={18} /></span>
        </div>
        <div className="settings-name">{me.name}</div>
        <div className="settings-sub">{me.phone} · {me.username}</div>
      </div>

      <div className="settings-card">
        <div className="settings-card-title">Аккаунты</div>
        <button className="account-row">
          <span className="account-av">Я</span>
          <span className="account-name">Я</span>
          <span className="account-badge">1</span>
          <IconChevron size={20} className="chev" />
        </button>
      </div>

      <div className="settings-card screen-pad-bottom">
        {settingsGroups.map((g) => {
          const Icon = groupIcons[g.icon]
          return (
            <button key={g.id} className="settings-row">
              <span className="settings-icon" style={{ background: g.color }}>
                <Icon size={20} />
              </span>
              <span className="settings-text">
                <span className="settings-title">{g.title}</span>
                <span className="settings-subtitle">{g.subtitle}</span>
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
