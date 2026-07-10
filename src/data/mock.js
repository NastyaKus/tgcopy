// Статические данные интерфейса (не пользовательские).
// Чаты, контакты и профиль приходят из Supabase.

export const folders = ['Все', 'Личные', 'Группы', 'Непрочит.']

export const settingsGroups = [
  { id: 'account', title: 'Аккаунт', subtitle: 'Номер, имя пользователя, «О себе»', color: 'var(--av-blue)', icon: 'user' },
  { id: 'chats', title: 'Настройки чатов', subtitle: 'Обои, ночной режим, анимации', color: 'var(--av-orange)', icon: 'chat' },
  { id: 'privacy', title: 'Конфиденциальность', subtitle: 'Время захода, устройства, ключи доступа', color: 'var(--av-green)', icon: 'lock' },
  { id: 'notif', title: 'Уведомления', subtitle: 'Звуки, звонки, счётчик сообщений', color: 'var(--av-red)', icon: 'bell' },
  { id: 'data', title: 'Данные и память', subtitle: 'Настройки загрузки медиафайлов', color: 'var(--av-blue)', icon: 'data' },
  { id: 'folders', title: 'Папки с чатами', subtitle: 'Сортировка чатов по папкам', color: 'var(--accent)', icon: 'folder' },
  { id: 'devices', title: 'Устройства', subtitle: 'Управление активными сеансами', color: 'var(--av-teal)', icon: 'devices' },
]

// Инициалы из отображаемого имени
export function initialsOf(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  if (parts.length === 1) return parts[0].slice(0, 1).toUpperCase()
  return (parts[0][0] + parts[1][0]).toUpperCase()
}

// «был(а) недавно» по времени последнего захода
export function lastSeenText(iso) {
  if (!iso) return 'был(а) недавно'
  const d = new Date(iso)
  const now = new Date()
  const sameDay = d.toDateString() === now.toDateString()
  const hh = String(d.getHours()).padStart(2, '0')
  const mm = String(d.getMinutes()).padStart(2, '0')
  if (sameDay) return `был(а) в ${hh}:${mm}`
  return `был(а) ${d.getDate()}.${String(d.getMonth() + 1).padStart(2, '0')}`
}

// Сообщение — только эмодзи (до 3) → показываем крупно без пузыря
export function isJumbo(content) {
  if (!content) return false
  const t = content.trim()
  if (!t) return false
  if (/[0-9A-Za-zА-Яа-яЁё]/.test(t)) return false
  if (!/\p{Extended_Pictographic}/u.test(t)) return false
  let count
  try {
    const seg = new Intl.Segmenter('ru', { granularity: 'grapheme' })
    count = [...seg.segment(t)].filter((s) => s.segment.trim()).length
  } catch {
    count = [...t].length
  }
  return count <= 3
}

// Время сообщения ЧЧ:ММ
export function timeOf(iso) {
  const d = new Date(iso)
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}
