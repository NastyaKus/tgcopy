import { useState, useEffect, useMemo } from 'react'
import Avatar from '../components/Avatar.jsx'
import { IconSearch, IconSort, IconPlus, IconUsers, IconPhone } from '../components/Icons.jsx'
import { initialsOf, lastSeenText } from '../data/mock.js'
import { getProfiles, getOrCreateDm } from '../lib/api.js'
import { useAuth } from '../context/AuthContext.jsx'
import { useToast } from '../components/Toast.jsx'
import './ContactsScreen.css'

const isOnline = (iso) => iso && Date.now() - new Date(iso).getTime() < 90 * 1000

export default function ContactsScreen({ onOpenChat, onNewGroup }) {
  const { session } = useAuth()
  const toast = useToast()
  const myId = session?.user?.id
  const [people, setPeople] = useState([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')
  const [opening, setOpening] = useState(false)

  useEffect(() => {
    if (!myId) return
    getProfiles(myId).then(setPeople).catch(console.error).finally(() => setLoading(false))
  }, [myId])

  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim()
    if (!q) return people
    return people.filter((p) =>
      p.display_name.toLowerCase().includes(q) || p.username.toLowerCase().includes(q))
  }, [people, query])

  const openDm = async (contact) => {
    if (opening) return
    setOpening(true)
    try {
      const convId = await getOrCreateDm(contact.id)
      onOpenChat({ id: convId, type: 'dm', title: contact.display_name, avatarColor: contact.avatar_color, avatarUrl: contact.avatar_url, partner: contact })
    } catch (e) { console.error(e); alert('Не удалось открыть чат') }
    finally { setOpening(false) }
  }

  return (
    <>
      <div className="screen">
        <div className="screen-header">
          <h1>Контакты</h1>
          <div className="header-actions">
            <button aria-label="Сортировка" onClick={() => toast('Сортировка — скоро')}><IconSort size={24} /></button>
          </div>
        </div>

        <div className="searchbar chats-search">
          <IconSearch size={20} />
          <input className="chats-search-input" placeholder="Поиск контактов"
            value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>

        <div className="contacts-card">
          <button className="contact-action" onClick={onNewGroup}>
            <span className="ca-icon" style={{ background: 'var(--av-blue)' }}><IconUsers size={22} /></span>
            <span className="ca-label">Новая группа</span>
          </button>
          <button className="contact-action" onClick={() => toast('Звонки — в следующей волне')}>
            <span className="ca-icon" style={{ background: 'var(--av-green)' }}><IconPhone size={22} /></span>
            <span className="ca-label">Недавние звонки</span>
          </button>
        </div>

        <div className="contacts-section screen-pad-bottom">
          <div className="section-title">Все контакты</div>
          {loading ? (
            <div className="list-empty"><span className="le-sub">Загрузка…</span></div>
          ) : filtered.length === 0 ? (
            <div className="list-empty">
              <span className="le-title">{query ? 'Не найдено' : 'Пока никого нет'}</span>
              {!query && <span className="le-sub">Зарегистрируйте второй аккаунт, чтобы начать переписку</span>}
            </div>
          ) : (
            filtered.map((c) => {
              const online = isOnline(c.last_seen)
              return (
                <button key={c.id} className="contact-row" onClick={() => openDm(c)}>
                  <Avatar color={c.avatar_color} avatarUrl={c.avatar_url} initials={initialsOf(c.display_name)} size={48} />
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

      <button className="fab" aria-label="Новая группа" onClick={onNewGroup}><IconPlus size={28} /></button>
    </>
  )
}
