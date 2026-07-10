import { IconReply, IconCopy, IconForward, IconPin, IconPencil, IconTrash } from './Icons.jsx'
import './MessageMenu.css'

const REACTIONS = ['👍', '❤️', '🔥', '😁', '😮', '😢', '🙏', '💯']

export default function MessageMenu({ message, isMine, onClose, onAction, onReact }) {
  const act = (a) => { onAction(a, message); onClose() }
  return (
    <div className="mm-overlay" onClick={onClose}>
      <div className="mm-panel" onClick={(e) => e.stopPropagation()}>
        <div className="mm-reactions">
          {REACTIONS.map((e) => (
            <button key={e} className="mm-react" onClick={() => { onReact(message, e); onClose() }}>
              {e}
            </button>
          ))}
        </div>
        <div className="mm-actions">
          <button className="mm-item" onClick={() => act('reply')}>
            <IconReply size={20} /> <span>Ответить</span>
          </button>
          {message.type === 'text' && !message.deleted && (
            <button className="mm-item" onClick={() => act('copy')}>
              <IconCopy size={20} /> <span>Копировать</span>
            </button>
          )}
          <button className="mm-item" onClick={() => act('forward')}>
            <IconForward size={20} /> <span>Переслать</span>
          </button>
          <button className="mm-item" onClick={() => act('pin')}>
            <IconPin size={20} /> <span>Закрепить</span>
          </button>
          {isMine && message.type === 'text' && !message.deleted && (
            <button className="mm-item" onClick={() => act('edit')}>
              <IconPencil size={20} /> <span>Редактировать</span>
            </button>
          )}
          {isMine && !message.deleted && (
            <button className="mm-item danger" onClick={() => act('delete')}>
              <IconTrash size={20} /> <span>Удалить</span>
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
