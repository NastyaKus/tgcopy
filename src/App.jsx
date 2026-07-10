import { useState } from 'react'
import StatusBar from './components/StatusBar.jsx'
import BottomNav from './components/BottomNav.jsx'
import ChatsScreen from './screens/ChatsScreen.jsx'
import ChatScreen from './screens/ChatScreen.jsx'
import ContactsScreen from './screens/ContactsScreen.jsx'
import SettingsScreen from './screens/SettingsScreen.jsx'
import ProfileScreen from './screens/ProfileScreen.jsx'
import { conversation } from './data/mock.js'
import './App.css'

export default function App() {
  const [tab, setTab] = useState('chats')
  const [openChat, setOpenChat] = useState(null)

  // Экран переписки перекрывает всё, включая нижнюю навигацию
  if (openChat) {
    return (
      <div className="phone">
        <StatusBar />
        <ChatScreen chat={conversation} onBack={() => setOpenChat(null)} />
      </div>
    )
  }

  return (
    <div className="phone">
      <StatusBar />
      {tab === 'chats' && <ChatsScreen onOpenChat={setOpenChat} />}
      {tab === 'contacts' && <ContactsScreen />}
      {tab === 'settings' && <SettingsScreen onOpenProfile={() => setTab('profile')} />}
      {tab === 'profile' && <ProfileScreen />}
      <BottomNav active={tab} onChange={setTab} />
    </div>
  )
}
