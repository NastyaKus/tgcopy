import { useState, useRef } from 'react'
import Avatar from '../components/Avatar.jsx'
import { IconBack, IconCheck, IconCamera } from '../components/Icons.jsx'
import { initialsOf } from '../data/mock.js'
import { updateProfile, uploadAvatar } from '../lib/api.js'
import { useAuth } from '../context/AuthContext.jsx'
import './EditProfileScreen.css'

export default function EditProfileScreen({ onBack }) {
  const { session, profile, reloadProfile } = useAuth()
  const myId = session?.user?.id
  const [name, setName] = useState(profile?.display_name ?? '')
  const [bio, setBio] = useState(profile?.bio ?? '')
  const [avatarUrl, setAvatarUrl] = useState(profile?.avatar_url ?? null)
  const [busy, setBusy] = useState(false)
  const [uploading, setUploading] = useState(false)
  const fileRef = useRef(null)

  const pickAvatar = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setUploading(true)
    try {
      const url = await uploadAvatar(file, myId)
      setAvatarUrl(url)
    } catch (err) { console.error(err); alert('Не удалось загрузить фото') }
    finally { setUploading(false) }
  }

  const save = async () => {
    if (busy) return
    setBusy(true)
    try {
      await updateProfile(myId, { display_name: name.trim() || profile.display_name, bio: bio.trim() || null, avatar_url: avatarUrl })
      await reloadProfile()
      onBack()
    } catch (e) { console.error(e); alert('Не удалось сохранить'); setBusy(false) }
  }

  return (
    <div className="screen ep-screen">
      <header className="ng-header">
        <button onClick={onBack} aria-label="Назад"><IconBack size={26} /></button>
        <div className="ng-title">Изменить профиль</div>
      </header>

      <div className="ep-avatar">
        <button className="ep-avatar-btn" onClick={() => fileRef.current?.click()}>
          <Avatar color={profile?.avatar_color} avatarUrl={avatarUrl} initials={initialsOf(name || '?')} size={104} />
          <span className="ep-avatar-cam">{uploading ? '…' : <IconCamera size={22} />}</span>
        </button>
        <input ref={fileRef} type="file" accept="image/*" hidden onChange={pickAvatar} />
      </div>

      <div className="ep-field">
        <label>Имя</label>
        <input className="ep-input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ваше имя" />
      </div>
      <div className="ep-field">
        <label>О себе</label>
        <textarea className="ep-input ep-textarea" value={bio} onChange={(e) => setBio(e.target.value)}
          placeholder="Несколько слов о себе" rows={3} />
      </div>
      <div className="ep-hint">@{profile?.username} · логин изменить нельзя</div>

      <button className={`fab ng-fab ${busy ? 'busy' : ''}`} onClick={save} aria-label="Сохранить">
        <IconCheck size={28} />
      </button>
    </div>
  )
}
