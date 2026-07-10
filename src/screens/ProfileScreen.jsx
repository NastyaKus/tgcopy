import { useState } from 'react'
import Avatar from '../components/Avatar.jsx'
import { IconDots, IconCamera, IconEdit, IconSettings, IconChevron } from '../components/Icons.jsx'
import { me } from '../data/mock.js'
import './ProfileScreen.css'

const tabs = ['Публикации', 'Архив публикаций', 'Подарки']

export default function ProfileScreen() {
  const [tab, setTab] = useState(0)

  return (
    <div className="screen profile-screen">
      <div className="profile-hero">
        <div className="profile-hero-top">
          <button className="hero-icon" aria-label="QR"><IconDots size={22} /></button>
          <button className="hero-icon" aria-label="Меню"><IconDots size={22} /></button>
        </div>

        <Avatar color={me.avatarColor} initials={me.initials} size={110} />
        <div className="profile-name">
          {me.name} <span className="profile-heart">я ❤</span>
        </div>
        <div className="profile-online">
          <span className="online-badge">1</span> в сети
        </div>

        <div className="profile-actions">
          <button className="pa-btn">
            <IconCamera size={22} />
            <span>Выбрать фото</span>
          </button>
          <button className="pa-btn">
            <IconEdit size={20} />
            <span>Изменить</span>
          </button>
          <button className="pa-btn">
            <IconSettings size={20} />
            <span>Настройки</span>
          </button>
        </div>

        <div className="profile-music">
          ♫ <b>Yakui The Maid</b> — Side Effects of Mushroom Tea <IconChevron size={16} />
        </div>
      </div>

      <div className="profile-info">
        <div className="info-item">
          <div className="info-value">{me.phone}</div>
          <div className="info-label">Телефон</div>
        </div>
        <div className="info-item">
          <div className="info-value">{me.username}</div>
          <div className="info-label">Имя пользователя</div>
        </div>
        <div className="info-item">
          <div className="info-value">{me.birthday}</div>
          <div className="info-label">День рождения</div>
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
        <button className="empty-add">
          <IconCamera size={20} /> Добавить
        </button>
      </div>
    </div>
  )
}
