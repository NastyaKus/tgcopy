import { useState } from 'react'
import { AuthProvider, useAuth } from './context/AuthContext.jsx'
import StatusBar from './components/StatusBar.jsx'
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
  const [openChat, setOpenChat] = useState(null) // объект беседы {id, ...}
  const [overlay, setOverlay] = useState(null)    // 'new-group' | 'edit-profile'

  if (openChat) {
    return (
      <div className="phone">
        <StatusBar />
        <ChatScreen conversation={openChat} onBack={() => setOpenChat(null)} />
      </div>
    )
  }
  if (overlay === 'new-group') {
    return (
      <div className="phone">
        <StatusBar />
        <NewGroupScreen onBack={() => setOverlay(null)} onCreated={(conv) => { setOverlay(null); setOpenChat(conv) }} />
      </div>
    )
  }
  if (overlay === 'edit-profile') {
    return (
      <div className="phone">
        <StatusBar />
        <EditProfileScreen onBack={() => setOverlay(null)} />
      </div>
    )
  }

  return (
    <div className="phone">
      <StatusBar />
      {tab === 'chats' && <ChatsScreen onOpenChat={setOpenChat} />}
      {tab === 'contacts' && (
        <ContactsScreen onOpenChat={setOpenChat} onNewGroup={() => setOverlay('new-group')} />
      )}
      {tab === 'settings' && <SettingsScreen onEditProfile={() => setOverlay('edit-profile')} />}
      {tab === 'profile' && <ProfileScreen onEditProfile={() => setOverlay('edit-profile')} />}
      <BottomNav active={tab} onChange={setTab} />
    </div>
  )
}

function Gate() {
  const { session, loading } = useAuth()
  if (loading) return <div className="phone"><Splash /></div>
  if (!session) return <div className="phone"><StatusBar /><AuthScreen /></div>
  return <MainApp />
}

export default function App() {
  return (
    <AuthProvider>
      <Gate />
    </AuthProvider>
  )
}
