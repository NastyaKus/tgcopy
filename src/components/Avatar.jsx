import { IconBookmark } from './Icons.jsx'

export default function Avatar({ color, initials, icon, size = 52 }) {
  const style = {
    width: size,
    height: size,
    background: icon === 'bookmark' ? 'var(--av-blue)' : color,
    fontSize: size * 0.4,
  }
  return (
    <div className="avatar" style={style}>
      {icon === 'bookmark' ? <IconBookmark size={size * 0.5} /> : initials}
    </div>
  )
}
