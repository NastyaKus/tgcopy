import Avatar from '../components/Avatar.jsx'
import {
  IconSearch, IconDots, IconCamera, IconChevron, IconProfile,
  IconChat, IconLock, IconBell, IconData, IconFolder, IconDevices,
} from '../components/Icons.jsx'
import { settingsGroups, initialsOf } from '../data/mock.js'
import { useAuth } from '../context/AuthContext.jsx'
import { useToast } from '../components/Toast.jsx'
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

export default function SettingsScreen({ onEditProfile, onChatSettings }) {
  const { profile, signOut } = useAuth()
  const toast = useToast()
  const name = profile?.display_name ?? '—'
  const username = profile?.username ? `@${profile.username}` : ''

  return (
    <div className="screen">
      <div className="screen-header settings-header">
        <div className="header-actions">
          <button aria-label="Поиск" onClick={() => toast('Поиск по настройкам — скоро')}><IconSearch size={24} /></button>
          <button aria-label="Меню" onClick={() => toast('Меню — скоро')}><IconDots size={24} /></button>
        </div>
      </div>

      <div className="settings-hero">
        <button className="settings-avatar-wrap" onClick={onEditProfile}>
          <Avatar
            color={profile?.avatar_color ?? 'var(--accent)'}
            avatarUrl={profile?.avatar_url}
            initials={initialsOf(name)}
            size={96}
          />
          <span className="avatar-camera"><IconCamera size={18} /></span>
        </button>
        <div className="settings-name">{name}</div>
        <div className="settings-sub">{username}</div>
      </div>

      <div className="settings-card">
        <div className="settings-card-title">Аккаунты</div>
        <button className="account-row" onClick={onEditProfile}>
          <Avatar color={profile?.avatar_color} avatarUrl={profile?.avatar_url} initials={initialsOf(name)} size={40} />
          <span className="account-name">{name}</span>
          <IconChevron size={20} className="chev" />
        </button>
      </div>

      <div className="settings-card">
        {settingsGroups.map((g) => {
          const Icon = groupIcons[g.icon]
          return (
            <button key={g.id} className="settings-row" onClick={
              g.id === 'account' ? onEditProfile
                : g.id === 'chats' ? onChatSettings
                : () => toast(`«${g.title}» — в следующей волне`)}>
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

      <div className="settings-card screen-pad-bottom">
        <button className="settings-row logout-row" onClick={signOut}>
          <span className="settings-text">
            <span className="settings-title logout-text">Выйти</span>
          </span>
        </button>
      </div>
    </div>
  )
}
