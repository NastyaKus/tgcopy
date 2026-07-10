import { IconBookmark } from './Icons.jsx'

export default function Avatar({ color, initials, icon, avatarUrl, size = 52 }) {
  const style = {
    width: size,
    height: size,
    background: icon === 'bookmark' ? 'var(--av-blue)' : color || 'var(--accent)',
    fontSize: size * 0.4,
  }
  if (avatarUrl) {
    return (
      <div className="avatar" style={{ width: size, height: size }}>
        <img className="avatar-img" src={avatarUrl} alt="" loading="lazy" />
      </div>
    )
  }
  return (
    <div className="avatar" style={style}>
      {icon === 'bookmark' ? <IconBookmark size={size * 0.5} /> : initials}
    </div>
  )
}
