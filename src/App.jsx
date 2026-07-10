import { useState } from 'react'
import { AuthProvider, useAuth } from './context/AuthContext.jsx'
import { ToastProvider } from './components/Toast.jsx'
import BottomNav from './components/BottomNav.jsx'
import AuthScreen from './screens/auth/AuthScreen.jsx'
import ChatsScreen from './screens/ChatsScreen.jsx'
import ChatScreen from './screens/ChatScreen.jsx'
import ContactsScreen from './screens/ContactsScreen.jsx'
import SettingsScreen from './screens/SettingsScreen.jsx'
import ProfileScreen from './screens/ProfileScreen.jsx'
import NewGroupScreen from './screens/NewGroupScreen.jsx'
import EditProfileScreen from './screens/EditProfileScreen.jsx'
import './App.css'

function Splash() {
  return <div className="splash"><div className="splash-logo">e</div></div>
}

function MainApp() {
  const [tab, setTab] = useState('chats')
  const [openChat, setOpenChat] = useState(null)
  const [overlay, setOverlay] = useState(null)

  if (openChat) {
    return <div className="phone"><ChatScreen conversation={openChat} onBack={() => setOpenChat(null)} /></div>
  }
  if (overlay === 'new-group') {
    return (
      <div className="phone">
        <NewGroupScreen onBack={() => setOverlay(null)} onCreated={(conv) => { setOverlay(null); setOpenChat(conv) }} />
      </div>
    )
  }
  if (overlay === 'edit-profile') {
    return <div className="phone"><EditProfileScreen onBack={() => setOverlay(null)} /></div>
  }

  return (
    <div className="phone">
      {tab === 'chats' && <ChatsScreen onOpenChat={setOpenChat} onNewChat={() => setTab('contacts')} />}
      {tab === 'contacts' && (
        <ContactsScreen onOpenChat={setOpenChat} onNewGroup={() => setOverlay('new-group')} />
      )}
      {tab === 'settings' && (
        <SettingsScreen onEditProfile={() => setOverlay('edit-profile')} />
      )}
      {tab === 'profile' && (
        <ProfileScreen onEditProfile={() => setOverlay('edit-profile')} onGoSettings={() => setTab('settings')} />
      )}
      <BottomNav active={tab} onChange={setTab} />
    </div>
  )
}

function Gate() {
  const { session, loading } = useAuth()
  if (loading) return <div className="phone"><Splash /></div>
  if (!session) return <div className="phone"><AuthScreen /></div>
  return <MainApp />
}

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <Gate />
      </ToastProvider>
    </AuthProvider>
  )
}
