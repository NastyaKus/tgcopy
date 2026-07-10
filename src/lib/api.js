import { supabase } from './supabase.js'

// Все профили, кроме текущего пользователя (для экрана «Контакты»)
export async function getProfiles(myId) {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, username, display_name, avatar_color, last_seen')
    .neq('id', myId)
    .order('display_name', { ascending: true })
  if (error) throw error
  return data
}

// Профиль по id
export async function getProfile(id) {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, username, display_name, avatar_color, last_seen')
    .eq('id', id)
    .single()
  if (error) throw error
  return data
}

// Список бесед: последнее сообщение по каждому собеседнику + число непрочитанных
export async function getConversations(myId) {
  const { data, error } = await supabase
    .from('messages')
    .select('id, sender_id, recipient_id, content, created_at, read')
    .or(`sender_id.eq.${myId},recipient_id.eq.${myId}`)
    .order('created_at', { ascending: false })
  if (error) throw error

  const byPartner = new Map()
  for (const m of data) {
    const partnerId = m.sender_id === myId ? m.recipient_id : m.sender_id
    if (!byPartner.has(partnerId)) {
      byPartner.set(partnerId, { partnerId, last: m, unread: 0 })
    }
    const entry = byPartner.get(partnerId)
    if (m.recipient_id === myId && !m.read) entry.unread += 1
  }

  const partnerIds = [...byPartner.keys()]
  if (partnerIds.length === 0) return []

  const { data: profiles, error: pErr } = await supabase
    .from('profiles')
    .select('id, username, display_name, avatar_color, last_seen')
    .in('id', partnerIds)
  if (pErr) throw pErr

  const profMap = new Map(profiles.map((p) => [p.id, p]))
  return [...byPartner.values()]
    .map((e) => ({ ...e, profile: profMap.get(e.partnerId) }))
    .filter((e) => e.profile)
    .sort((a, b) => new Date(b.last.created_at) - new Date(a.last.created_at))
}

// Все сообщения переписки с собеседником (по возрастанию времени)
export async function getMessages(myId, partnerId) {
  const { data, error } = await supabase
    .from('messages')
    .select('id, sender_id, recipient_id, content, created_at, read')
    .or(
      `and(sender_id.eq.${myId},recipient_id.eq.${partnerId}),` +
        `and(sender_id.eq.${partnerId},recipient_id.eq.${myId})`,
    )
    .order('created_at', { ascending: true })
  if (error) throw error
  return data
}

// Отправить сообщение
export async function sendMessage(myId, partnerId, content) {
  const { data, error } = await supabase
    .from('messages')
    .insert({ sender_id: myId, recipient_id: partnerId, content })
    .select('id, sender_id, recipient_id, content, created_at, read')
    .single()
  if (error) throw error
  return data
}

// Пометить входящие от собеседника прочитанными
export async function markRead(myId, partnerId) {
  const { error } = await supabase
    .from('messages')
    .update({ read: true })
    .eq('recipient_id', myId)
    .eq('sender_id', partnerId)
    .eq('read', false)
  if (error) throw error
}

// Realtime-подписка на входящие сообщения текущего пользователя.
// cb получает объект нового сообщения. Возвращает функцию отписки.
export function subscribeIncoming(myId, cb) {
  const channel = supabase
    .channel(`incoming:${myId}`)
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
        filter: `recipient_id=eq.${myId}`,
      },
      (payload) => cb(payload.new),
    )
    .subscribe()
  return () => supabase.removeChannel(channel)
}
