import { useState, useEffect } from 'react'
import Avatar from '../components/Avatar.jsx'
import SearchBar from '../components/SearchBar.jsx'
import { IconSort, IconPlus, IconInvite, IconPhone } from '../components/Icons.jsx'
import { initialsOf, lastSeenText } from '../data/mock.js'
import { getProfiles } from '../lib/api.js'
import { useAuth } from '../context/AuthContext.jsx'
import './ContactsScreen.css'

const actions = [
  { id: 'invite', label: 'Пригласить друзей', color: 'var(--av-blue)', Icon: IconInvite },
  { id: 'calls', label: 'Недавние звонки', color: 'var(--av-green)', Icon: IconPhone },
]

// «в сети», если заходил в последние 2 минуты
const isOnline = (iso) => iso && Date.now() - new Date(iso).getTime() < 2 * 60 * 1000

export default function ContactsScreen({ onOpenChat }) {
  const { session } = useAuth()
  const myId = session?.user?.id
  const [people, setPeople] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!myId) return
    getProfiles(myId)
      .then(setPeople)
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [myId])

  return (
    <>
      <div className="screen">
        <div className="screen-header">
          <h1>Контакты</h1>
          <div className="header-actions">
            <button aria-label="Сортировка"><IconSort size={24} /></button>
          </div>
        </div>

        <SearchBar placeholder="Поиск контактов" />

        <div className="contacts-card">
          {actions.map((a) => (
            <button key={a.id} className="contact-action">
              <span className="ca-icon" style={{ background: a.color }}>
                <a.Icon size={22} />
              </span>
              <span className="ca-label">{a.label}</span>
            </button>
          ))}
        </div>

        <div className="contacts-section screen-pad-bottom">
          <div className="section-title">Сортировка по имени</div>
          {loading ? (
            <div className="list-empty"><span className="le-sub">Загрузка…</span></div>
          ) : people.length === 0 ? (
            <div className="list-empty">
              <span className="le-title">Пока никого нет</span>
              <span className="le-sub">Зарегистрируйте второй аккаунт, чтобы начать переписку</span>
            </div>
          ) : (
            people.map((c) => {
              const online = isOnline(c.last_seen)
              return (
                <button key={c.id} className="contact-row" onClick={() => onOpenChat(c)}>
                  <Avatar color={c.avatar_color} initials={initialsOf(c.display_name)} size={48} />
                  <div className="contact-body">
                    <div className="contact-name">{c.display_name}</div>
                    <div className={`contact-status ${online ? 'online' : ''}`}>
                      {online ? 'в сети' : lastSeenText(c.last_seen)}
                    </div>
                  </div>
                </button>
              )
            })
          )}
        </div>
      </div>

      <button className="fab" aria-label="Добавить контакт">
        <IconPlus size={28} />
      </button>
    </>
  )
}
