import { useState, useEffect } from 'react'
import Avatar from '../components/Avatar.jsx'
import { IconBack, IconClose, IconPlus, IconCheck } from '../components/Icons.jsx'
import { initialsOf, lastSeenText } from '../data/mock.js'
import { getProfiles, addMember, leaveConversation, getConversationMeta } from '../lib/api.js'
import { useAuth } from '../context/AuthContext.jsx'
import { useToast } from '../components/Toast.jsx'
import './ChatInfoScreen.css'

const isOnline = (iso) => iso && Date.now() - new Date(iso).getTime() < 90 * 1000

export default function ChatInfoScreen({ meta, onClose, onLeft, onMetaChange }) {
  const { session } = useAuth()
  const myId = session?.user?.id
  const toast = useToast()
  const [picker, setPicker] = useState(false)
  const [candidates, setCandidates] = useState([])
  const isGroup = meta.type === 'group'

  const openPicker = async () => {
    setPicker(true)
    try {
      const all = await getProfiles(myId)
      const existing = new Set(meta.members.map((m) => m.id))
      setCandidates(all.filter((p) => !existing.has(p.id)))
    } catch (e) { console.error(e) }
  }

  const add = async (contact) => {
    try {
      await addMember(meta.id, contact.id)
      const fresh = await getConversationMeta(myId, meta.id)
      onMetaChange?.(fresh)
      setPicker(false)
      toast(`${contact.display_name} добавлен(а)`)
    } catch (e) { console.error(e); toast('Не удалось добавить') }
  }

  const leave = async () => {
    try {
      await leaveConversation(meta.id, myId)
      onLeft?.()
    } catch (e) { console.error(e); toast('Не удалось выйти') }
  }

  return (
    <div className="info-screen">
      <header className="info-header">
        <button onClick={onClose} aria-label="Закрыть"><IconBack size={26} /></button>
        <div className="info-header-title">Информация</div>
      </header>

      <div className="info-hero">
        <Avatar color={meta.avatarColor} avatarUrl={meta.avatarUrl} initials={initialsOf(meta.title)} size={96} />
        <div className="info-name">{meta.title}</div>
        <div className="info-sub">
          {isGroup
            ? `${meta.memberCount} участник(ов)`
            : (meta.partner?.username ? `@${meta.partner.username}` : '')}
        </div>
      </div>

      {!isGroup && meta.partner?.bio && (
        <div className="info-card">
          <div className="info-item">
            <div className="info-value">{meta.partner.bio}</div>
            <div className="info-label">О себе</div>
          </div>
        </div>
      )}

      {isGroup && (
        <>
          <div className="info-section">
            <span>Участники</span>
            <button className="info-add" onClick={openPicker}><IconPlus size={18} /> Добавить</button>
          </div>
          <div className="info-card">
            {meta.members.map((m) => {
              const online = isOnline(m.last_seen)
              return (
                <div key={m.id} className="member-row">
                  <Avatar color={m.avatar_color} avatarUrl={m.avatar_url} initials={initialsOf(m.display_name)} size={44} />
                  <div className="member-body">
                    <div className="member-name">{m.display_name}{m.id === myId ? ' (вы)' : ''}</div>
                    <div className={`member-status ${online ? 'online' : ''}`}>
                      {online ? 'в сети' : lastSeenText(m.last_seen)}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

          <div className="info-card">
            <button className="info-danger" onClick={leave}>Выйти из группы</button>
          </div>
        </>
      )}

      {picker && (
        <div className="picker-overlay" onClick={() => setPicker(false)}>
          <div className="picker-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="picker-head">
              <span>Добавить участника</span>
              <button onClick={() => setPicker(false)} aria-label="Закрыть"><IconClose size={20} /></button>
            </div>
            <div className="picker-list">
              {candidates.length === 0 && <div className="picker-empty">Некого добавить</div>}
              {candidates.map((c) => (
                <button key={c.id} className="picker-row" onClick={() => add(c)}>
                  <Avatar color={c.avatar_color} avatarUrl={c.avatar_url} initials={initialsOf(c.display_name)} size={42} />
                  <div className="member-body">
                    <div className="member-name">{c.display_name}</div>
                    <div className="member-status">@{c.username}</div>
                  </div>
                  <span className="picker-add"><IconCheck size={18} /></span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
