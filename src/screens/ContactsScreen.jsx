import Avatar from '../components/Avatar.jsx'
import SearchBar from '../components/SearchBar.jsx'
import { IconSort, IconPlus, IconInvite, IconPhone } from '../components/Icons.jsx'
import { contacts, contactActions } from '../data/mock.js'
import './ContactsScreen.css'

const actionIcons = { invite: IconInvite, phone: IconPhone }

export default function ContactsScreen() {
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
          {contactActions.map((a) => {
            const Icon = actionIcons[a.icon]
            return (
              <button key={a.id} className="contact-action">
                <span className="ca-icon" style={{ background: a.color }}>
                  <Icon size={22} />
                </span>
                <span className="ca-label">{a.label}</span>
              </button>
            )
          })}
        </div>

        <div className="contacts-section screen-pad-bottom">
          <div className="section-title">Сортировка по времени захода</div>
          {contacts.map((c) => (
            <div key={c.id} className="contact-row">
              <Avatar color={c.color} initials={c.initials} size={48} />
              <div className="contact-body">
                <div className="contact-name">{c.name}</div>
                <div className={`contact-status ${c.online ? 'online' : ''}`}>{c.status}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <button className="fab" aria-label="Добавить контакт">
        <IconPlus size={28} />
      </button>
    </>
  )
}
