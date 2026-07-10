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
import './App.css'

function Splash() {
  return (
    <div className="splash">
      <div className="splash-logo">e</div>
    </div>
  )
}

function MainApp() {
  const [tab, setTab] = useState('chats')
  const [openChat, setOpenChat] = useState(null) // профиль собеседника

  const openConversation = (partner) => {
    setOpenChat(partner)
  }

  if (openChat) {
    return (
      <div className="phone">
        <StatusBar />
        <ChatScreen partner={openChat} onBack={() => setOpenChat(null)} />
      </div>
    )
  }

  return (
    <div className="phone">
      <StatusBar />
      {tab === 'chats' && <ChatsScreen onOpenChat={openConversation} />}
      {tab === 'contacts' && (
        <ContactsScreen onOpenChat={openConversation} onGoChats={() => setTab('chats')} />
      )}
      {tab === 'settings' && <SettingsScreen />}
      {tab === 'profile' && <ProfileScreen />}
      <BottomNav active={tab} onChange={setTab} />
    </div>
  )
}

function Gate() {
  const { session, loading } = useAuth()
  if (loading) {
    return (
      <div className="phone">
        <Splash />
      </div>
    )
  }
  if (!session) {
    return (
      <div className="phone">
        <StatusBar />
        <AuthScreen />
      </div>
    )
  }
  return <MainApp />
}

export default function App() {
  return (
    <AuthProvider>
      <Gate />
    </AuthProvider>
  )
}
