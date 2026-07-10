import { IconBack, IconCheck } from '../components/Icons.jsx'
import { useTheme } from '../context/ThemeContext.jsx'
import './ChatSettingsScreen.css'

const options = [
  { id: 'dark', label: 'Тёмная', hint: 'Классический тёмный фон' },
  { id: 'light', label: 'Светлая', hint: 'Светлый фон' },
  { id: 'system', label: 'Как в системе', hint: 'Следовать настройкам устройства' },
]

export default function ChatSettingsScreen({ onBack }) {
  const { pref, setPref } = useTheme()
  return (
    <div className="screen cs-screen">
      <header className="ng-header">
        <button onClick={onBack} aria-label="Назад"><IconBack size={26} /></button>
        <div className="ng-title">Настройки чатов</div>
      </header>

      <div className="cs-preview">
        <div className="cs-bubble in">Как тебе новая тема?</div>
        <div className="cs-bubble out">Огонь 🔥</div>
      </div>

      <div className="section-title" style={{ padding: '10px 16px 6px' }}>Оформление</div>
      <div className="cs-card">
        {options.map((o) => (
          <button key={o.id} className="cs-row" onClick={() => setPref(o.id)}>
            <span className={`cs-swatch ${o.id}`} />
            <span className="cs-text">
              <span className="cs-label">{o.label}</span>
              <span className="cs-hint">{o.hint}</span>
            </span>
            {pref === o.id && <span className="cs-check"><IconCheck size={18} /></span>}
          </button>
        ))}
      </div>
    </div>
  )
}
