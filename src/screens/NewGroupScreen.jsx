import { useState, useEffect } from 'react'
import Avatar from '../components/Avatar.jsx'
import { IconBack, IconCheck, IconSearch } from '../components/Icons.jsx'
import { initialsOf } from '../data/mock.js'
import { getProfiles, createGroup, getConversationMeta } from '../lib/api.js'
import { useAuth } from '../context/AuthContext.jsx'
import './NewGroupScreen.css'

export default function NewGroupScreen({ onBack, onCreated }) {
  const { session } = useAuth()
  const myId = session?.user?.id
  const [people, setPeople] = useState([])
  const [selected, setSelected] = useState(new Set())
  const [title, setTitle] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (myId) getProfiles(myId).then(setPeople).catch(console.error)
  }, [myId])

  const toggle = (id) => {
    setSelected((prev) => {
      const n = new Set(prev)
      n.has(id) ? n.delete(id) : n.add(id)
      return n
    })
  }

  const create = async () => {
    if (!title.trim() || selected.size === 0 || busy) return
    setBusy(true)
    try {
      const convId = await createGroup(title.trim(), [...selected])
      const meta = await getConversationMeta(myId, convId)
      onCreated({ id: convId, ...meta })
    } catch (e) { console.error(e); alert('Не удалось создать группу'); setBusy(false) }
  }

  const canCreate = title.trim() && selected.size > 0

  return (
    <div className="screen ng-screen">
      <header className="ng-header">
        <button onClick={onBack} aria-label="Назад"><IconBack size={26} /></button>
        <div className="ng-title">Новая группа</div>
        <div className="ng-count">{selected.size} выбр.</div>
      </header>

      <div className="ng-name">
        <Avatar color="var(--accent)" initials={initialsOf(title || 'Г')} size={52} />
        <input className="ng-name-input" placeholder="Название группы"
          value={title} onChange={(e) => setTitle(e.target.value)} autoFocus />
      </div>

      <div className="section-title" style={{ padding: '10px 16px 6px' }}>Участники</div>
      <div className="ng-list screen-pad-bottom">
        {people.map((c) => {
          const on = selected.has(c.id)
          return (
            <button key={c.id} className="contact-row" onClick={() => toggle(c.id)}>
              <div className="ng-avatar-wrap">
                <Avatar color={c.avatar_color} avatarUrl={c.avatar_url} initials={initialsOf(c.display_name)} size={48} />
                {on && <span className="ng-tick"><IconCheck size={14} /></span>}
              </div>
              <div className="contact-body">
                <div className="contact-name">{c.display_name}</div>
                <div className="contact-status">@{c.username}</div>
              </div>
            </button>
          )
        })}
        {people.length === 0 && (
          <div className="list-empty"><span className="le-sub">Нет контактов для добавления</span></div>
        )}
      </div>

      {canCreate && (
        <button className={`fab ng-fab ${busy ? 'busy' : ''}`} onClick={create} aria-label="Создать">
          <IconCheck size={28} />
        </button>
      )}
    </div>
  )
}
