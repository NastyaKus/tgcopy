import { useState } from 'react'
import Avatar from '../components/Avatar.jsx'
import { IconDots, IconCamera, IconEdit, IconSettings } from '../components/Icons.jsx'
import { initialsOf } from '../data/mock.js'
import { useAuth } from '../context/AuthContext.jsx'
import { useToast } from '../components/Toast.jsx'
import './ProfileScreen.css'

const tabs = ['Публикации', 'Архив публикаций', 'Подарки']

export default function ProfileScreen({ onEditProfile, onGoSettings }) {
  const { profile } = useAuth()
  const toast = useToast()
  const [tab, setTab] = useState(0)

  const name = profile?.display_name ?? '—'
  const username = profile?.username ? `@${profile.username}` : ''

  return (
    <div className="screen profile-screen">
      <div className="profile-hero">
        <div className="profile-hero-top">
          <button className="hero-icon" aria-label="QR" onClick={() => toast('QR-код — скоро')}><IconDots size={22} /></button>
          <button className="hero-icon" aria-label="Меню" onClick={() => toast('Меню — скоро')}><IconDots size={22} /></button>
        </div>

        <Avatar
          color={profile?.avatar_color ?? 'var(--accent)'}
          avatarUrl={profile?.avatar_url}
          initials={initialsOf(name)}
          size={110}
        />
        <div className="profile-name">{name}</div>
        <div className="profile-online">
          <span className="online-badge">1</span> в сети
        </div>

        <div className="profile-actions">
          <button className="pa-btn" onClick={onEditProfile}>
            <IconCamera size={22} />
            <span>Выбрать фото</span>
          </button>
          <button className="pa-btn" onClick={onEditProfile}>
            <IconEdit size={20} />
            <span>Изменить</span>
          </button>
          <button className="pa-btn" onClick={onGoSettings}>
            <IconSettings size={20} />
            <span>Настройки</span>
          </button>
        </div>
      </div>

      <div className="profile-info">
        <div className="info-item">
          <div className="info-value">{username || '—'}</div>
          <div className="info-label">Имя пользователя</div>
        </div>
        <div className="info-item">
          <div className="info-value">{profile?.bio || 'Расскажите о себе'}</div>
          <div className="info-label">О себе</div>
        </div>
      </div>

      <div className="profile-tabs">
        {tabs.map((t, i) => (
          <button
            key={t}
            className={`ptab ${tab === i ? 'active' : ''}`}
            onClick={() => setTab(i)}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="profile-empty screen-pad-bottom">
        <div className="empty-title">Публикаций пока нет…</div>
        <div className="empty-sub">Публикуйте фотографии и видео в своём профиле</div>
        <button className="empty-add" onClick={() => toast('Публикации — в следующей волне')}>
          <IconCamera size={20} /> Добавить
        </button>
      </div>
    </div>
  )
}
