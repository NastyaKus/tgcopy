import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { supabase, loginToEmail } from '../lib/supabase.js'
import { startPresenceHeartbeat } from '../lib/api.js'

const AuthContext = createContext(null)

const AVATAR_COLORS = [
  '#e8635a', '#f0964a', '#5cb85c', '#5aa9e6', '#a67ce0', '#35c2c2', '#f59e0b',
]
const randomColor = () =>
  AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)]

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  const loadProfile = useCallback(async (userId) => {
    if (!userId) return setProfile(null)
    const { data } = await supabase
      .from('profiles')
      .select('id, username, display_name, avatar_color, bio, last_seen')
      .eq('id', userId)
      .single()
    setProfile(data ?? null)
  }, [])

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data }) => {
      setSession(data.session)
      await loadProfile(data.session?.user?.id)
      setLoading(false)
    })

    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => {
      setSession(s)
      loadProfile(s?.user?.id)
    })
    return () => sub.subscription.unsubscribe()
  }, [loadProfile])

  // Presence: обновляем last_seen, пока есть сессия
  useEffect(() => {
    const uid = session?.user?.id
    if (!uid) return
    return startPresenceHeartbeat(uid)
  }, [session?.user?.id])

  const signIn = useCallback(async (login, password) => {
    const { error } = await supabase.auth.signInWithPassword({
      email: loginToEmail(login),
      password,
    })
    if (error) throw new Error('Неверный логин или пароль')
  }, [])

  const signUp = useCallback(async (login, password, displayName) => {
    const username = login.trim().toLowerCase()
    const { error } = await supabase.auth.signUp({
      email: loginToEmail(username),
      password,
      options: {
        data: {
          username,
          display_name: displayName.trim() || username,
          avatar_color: randomColor(),
        },
      },
    })
    if (error) {
      if (/already registered/i.test(error.message)) {
        throw new Error('Такой логин уже занят')
      }
      throw new Error(error.message)
    }
  }, [])

  const signOut = useCallback(async () => {
    await supabase.auth.signOut()
    setProfile(null)
  }, [])

  const value = { session, profile, loading, signIn, signUp, signOut, reloadProfile: () => loadProfile(session?.user?.id) }
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)
