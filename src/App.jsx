import { useState } from 'react'
import { AuthProvider, useAuth } from './context/AuthContext.jsx'
import { ThemeProvider } from './context/ThemeContext.jsx'
import { ToastProvider } from './components/Toast.jsx'
import { useIsDesktop } from './hooks/useMediaQuery.js'
import BottomNav from './components/BottomNav.jsx'
import ChatPlaceholder from './components/ChatPlaceholder.jsx'
import AuthScreen from './screens/auth/AuthScreen.jsx'
import ChatsScreen from './screens/ChatsScreen.jsx'
import ChatScreen from './screens/ChatScreen.jsx'
import ContactsScreen from './screens/ContactsScreen.jsx'
import SettingsScreen from './screens/SettingsScreen.jsx'
import ProfileScreen from './screens/ProfileScreen.jsx'
import NewGroupScreen from './screens/NewGroupScreen.jsx'
import EditProfileScreen from './screens/EditProfileScreen.jsx'
import ChatSettingsScreen from './screens/ChatSettingsScreen.jsx'
import './App.css'

function Splash() {
  return <div className="splash"><div className="splash-logo">e</div></div>
}

function MainApp() {
  const isDesktop = useIsDesktop()
  const [tab, setTab] = useState('chats')
  const [openChat, setOpenChat] = useState(null)
  const [overlay, setOverlay] = useState(null)
  const [unread, setUnread] = useState(0)

  const listFor = (t) => {
    if (t === 'chats')
      return <ChatsScreen onOpenChat={setOpenChat} onNewChat={() => setTab('contacts')}
        activeId={openChat?.id} onUnreadChange={setUnread} />
    if (t === 'contacts')
      return <ContactsScreen onOpenChat={setOpenChat} onNewGroup={() => setOverlay('new-group')} />
    if (t === 'settings')
      return <SettingsScreen onEditProfile={() => setOverlay('edit-profile')} onChatSettings={() => setOverlay('chat-settings')} />
    if (t === 'profile')
      return <ProfileScreen onEditProfile={() => setOverlay('edit-profile')} onGoSettings={() => setTab('settings')} />
    return null
  }

  const overlayEl = () => {
    if (overlay === 'new-group')
      return <NewGroupScreen onBack={() => setOverlay(null)} onCreated={(conv) => { setOverlay(null); setOpenChat(conv) }} />
    if (overlay === 'edit-profile')
      return <EditProfileScreen onBack={() => setOverlay(null)} />
    if (overlay === 'chat-settings')
      return <ChatSettingsScreen onBack={() => setOverlay(null)} />
    return null
  }

  // ── Десктоп: две панели ──
  if (isDesktop) {
    return (
      <div className="desktop">
        <BottomNav variant="rail" active={tab} unread={unread}
          onChange={(t) => { setTab(t); setOverlay(null) }} />
        <div className="desktop-list" key={tab}>{listFor(tab)}</div>
        <div className="desktop-main">
          {openChat
            ? <ChatScreen key={openChat.id} conversation={openChat} embedded onBack={() => setOpenChat(null)} />
            : <ChatPlaceholder />}
        </div>
        {overlay && <div className="desktop-overlay">{overlayEl()}</div>}
      </div>
    )
  }

  // ── Мобайл: одна панель ──
  if (openChat)
    return <div className="phone"><ChatScreen key={openChat.id} conversation={openChat} onBack={() => setOpenChat(null)} /></div>
  if (overlay)
    return <div className="phone">{overlayEl()}</div>

  return (
    <div className="phone">
      <div className="screen-enter" key={tab} style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
        {listFor(tab)}
      </div>
      <BottomNav active={tab} unread={unread} onChange={setTab} />
    </div>
  )
}

function Gate() {
  const { session, loading } = useAuth()
  const isDesktop = useIsDesktop()
  const frame = `phone${isDesktop ? ' framed' : ''}`
  if (loading) return <div className={frame}><Splash /></div>
  if (!session) return <div className={frame}><AuthScreen /></div>
  return <MainApp />
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ToastProvider>
          <Gate />
        </ToastProvider>
      </AuthProvider>
    </ThemeProvider>
  )
}
