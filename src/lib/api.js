import { supabase } from './supabase.js'

const PROFILE_COLS = 'id, username, display_name, avatar_color, avatar_url, bio, last_seen'

// ─────────────────────────────── Профили ───────────────────────────────
export async function getProfiles(myId) {
  const { data, error } = await supabase
    .from('profiles')
    .select(PROFILE_COLS)
    .neq('id', myId)
    .order('display_name', { ascending: true })
  if (error) throw error
  return data
}

export async function updateProfile(myId, patch) {
  const { data, error } = await supabase
    .from('profiles')
    .update(patch)
    .eq('id', myId)
    .select(PROFILE_COLS)
    .single()
  if (error) throw error
  return data
}

// ─────────────────────────────── Диалоги ───────────────────────────────
export async function getOrCreateDm(otherId) {
  const { data, error } = await supabase.rpc('get_or_create_dm', { other: otherId })
  if (error) throw error
  return data // conversation id
}

export async function createGroup(title, memberIds) {
  const { data, error } = await supabase.rpc('create_group', {
    p_title: title,
    member_ids: memberIds,
  })
  if (error) throw error
  return data
}

// Список бесед: для каждого диалога — партнёр/группа, последнее сообщение, непрочитанные
export async function getConversations(myId) {
  // мои членства с last_read_at
  const { data: myMembers, error: e1 } = await supabase
    .from('conversation_members')
    .select('conversation_id, last_read_at')
    .eq('user_id', myId)
  if (e1) throw e1
  if (!myMembers.length) return []

  const convIds = myMembers.map((m) => m.conversation_id)
  const readMap = new Map(myMembers.map((m) => [m.conversation_id, m.last_read_at]))

  const [{ data: convs, error: e2 }, { data: members, error: e3 }] = await Promise.all([
    supabase.from('conversations').select('*').in('id', convIds),
    supabase
      .from('conversation_members')
      .select('conversation_id, user_id, profiles(' + PROFILE_COLS + ')')
      .in('conversation_id', convIds),
  ])
  if (e2) throw e2
  if (e3) throw e3

  // последнее сообщение по каждому диалогу
  const { data: lastMsgs, error: e4 } = await supabase
    .from('messages')
    .select('id, conversation_id, sender_id, content, type, deleted, created_at')
    .in('conversation_id', convIds)
    .order('created_at', { ascending: false })
  if (e4) throw e4

  const lastByConv = new Map()
  const unreadByConv = new Map()
  for (const m of lastMsgs) {
    if (!lastByConv.has(m.conversation_id)) lastByConv.set(m.conversation_id, m)
    const lastRead = readMap.get(m.conversation_id)
    if (m.sender_id !== myId && (!lastRead || new Date(m.created_at) > new Date(lastRead))) {
      unreadByConv.set(m.conversation_id, (unreadByConv.get(m.conversation_id) || 0) + 1)
    }
  }

  const membersByConv = new Map()
  for (const m of members) {
    if (!membersByConv.has(m.conversation_id)) membersByConv.set(m.conversation_id, [])
    membersByConv.get(m.conversation_id).push(m.profiles)
  }

  return convs
    .map((c) => {
      const mem = membersByConv.get(c.id) || []
      const partner = c.type === 'dm' ? mem.find((p) => p && p.id !== myId) : null
      return {
        id: c.id,
        type: c.type,
        title: c.type === 'group' ? c.title : partner?.display_name || 'Диалог',
        avatarColor: c.type === 'group' ? c.avatar_color : partner?.avatar_color,
        avatarUrl: c.type === 'group' ? c.avatar_url : partner?.avatar_url,
        partner,
        members: mem,
        memberCount: mem.length,
        last: lastByConv.get(c.id) || null,
        unread: unreadByConv.get(c.id) || 0,
      }
    })
    .filter((c) => c.last) // показываем беседы, где есть сообщения
    .sort((a, b) => new Date(b.last.created_at) - new Date(a.last.created_at))
}

export async function addMember(convId, userId) {
  const { error } = await supabase
    .from('conversation_members')
    .insert({ conversation_id: convId, user_id: userId, role: 'member' })
  if (error) throw error
}

export async function leaveConversation(convId, userId) {
  const { error } = await supabase
    .from('conversation_members')
    .delete()
    .eq('conversation_id', convId)
    .eq('user_id', userId)
  if (error) throw error
}

export async function getConversationMeta(myId, convId) {
  const { data: c, error } = await supabase
    .from('conversations')
    .select('*')
    .eq('id', convId)
    .single()
  if (error) throw error
  const { data: members, error: e2 } = await supabase
    .from('conversation_members')
    .select('user_id, profiles(' + PROFILE_COLS + ')')
    .eq('conversation_id', convId)
  if (e2) throw e2
  const mem = members.map((m) => m.profiles)
  const partner = c.type === 'dm' ? mem.find((p) => p && p.id !== myId) : null
  return {
    id: c.id,
    type: c.type,
    title: c.type === 'group' ? c.title : partner?.display_name || 'Диалог',
    avatarColor: c.type === 'group' ? c.avatar_color : partner?.avatar_color,
    avatarUrl: c.type === 'group' ? c.avatar_url : partner?.avatar_url,
    pinnedMessageId: c.pinned_message_id,
    partner,
    members: mem,
    memberCount: mem.length,
  }
}

// ─────────────────────────────── Сообщения ─────────────────────────────
const MSG_COLS =
  'id, conversation_id, sender_id, content, type, attachment_url, attachment_meta, reply_to, edited_at, deleted, created_at'

export async function getMessages(convId) {
  const { data, error } = await supabase
    .from('messages')
    .select(MSG_COLS)
    .eq('conversation_id', convId)
    .order('created_at', { ascending: true })
  if (error) throw error

  const ids = data.map((m) => m.id)
  let reactions = []
  if (ids.length) {
    const { data: r } = await supabase
      .from('message_reactions')
      .select('message_id, user_id, emoji')
      .in('message_id', ids)
    reactions = r || []
  }
  return attachReactions(data, reactions)
}

export function attachReactions(messages, reactions) {
  const byMsg = new Map()
  for (const r of reactions) {
    if (!byMsg.has(r.message_id)) byMsg.set(r.message_id, [])
    byMsg.get(r.message_id).push(r)
  }
  return messages.map((m) => ({ ...m, reactions: byMsg.get(m.id) || [] }))
}

export async function getMessage(id) {
  const { data, error } = await supabase.from('messages').select(MSG_COLS).eq('id', id).single()
  if (error) throw error
  return data
}

export async function sendMessage(convId, senderId, payload) {
  const row = {
    conversation_id: convId,
    sender_id: senderId,
    content: payload.content ?? null,
    type: payload.type ?? 'text',
    attachment_url: payload.attachment_url ?? null,
    attachment_meta: payload.attachment_meta ?? null,
    reply_to: payload.reply_to ?? null,
  }
  const { data, error } = await supabase.from('messages').insert(row).select(MSG_COLS).single()
  if (error) throw error
  return { ...data, reactions: [] }
}

export async function editMessage(id, content) {
  const { data, error } = await supabase
    .from('messages')
    .update({ content, edited_at: new Date().toISOString() })
    .eq('id', id)
    .select(MSG_COLS)
    .single()
  if (error) throw error
  return data
}

export async function deleteMessage(id) {
  const { error } = await supabase
    .from('messages')
    .update({ deleted: true, content: null, attachment_url: null })
    .eq('id', id)
  if (error) throw error
}

export async function pinMessage(convId, messageId) {
  const { error } = await supabase
    .from('conversations')
    .update({ pinned_message_id: messageId })
    .eq('id', convId)
  if (error) throw error
}

export async function toggleReaction(messageId, userId, emoji, active) {
  if (active) {
    const { error } = await supabase
      .from('message_reactions')
      .delete()
      .eq('message_id', messageId)
      .eq('user_id', userId)
      .eq('emoji', emoji)
    if (error) throw error
  } else {
    const { error } = await supabase
      .from('message_reactions')
      .insert({ message_id: messageId, user_id: userId, emoji })
    if (error) throw error
  }
}

export async function markRead(convId, userId) {
  const { error } = await supabase
    .from('conversation_members')
    .update({ last_read_at: new Date().toISOString() })
    .eq('conversation_id', convId)
    .eq('user_id', userId)
  if (error) throw error
}

// ─────────────────────────────── Поиск ─────────────────────────────────
export async function searchMessages(myId, query) {
  if (!query.trim()) return []
  // ищем среди своих диалогов (RLS отсечёт чужое, но фильтр ускоряет)
  const { data, error } = await supabase
    .from('messages')
    .select(MSG_COLS)
    .ilike('content', `%${query}%`)
    .eq('deleted', false)
    .order('created_at', { ascending: false })
    .limit(50)
  if (error) throw error
  return data
}

// ─────────────────────────────── Storage ───────────────────────────────
export async function uploadAttachment(file, convId) {
  const ext = file.name?.split('.').pop() || 'bin'
  const path = `${convId}/${crypto.randomUUID()}.${ext}`
  const { error } = await supabase.storage.from('media').upload(path, file, {
    contentType: file.type || 'application/octet-stream',
    upsert: false,
  })
  if (error) throw error
  const { data } = supabase.storage.from('media').getPublicUrl(path)
  return data.publicUrl
}

export async function uploadAvatar(file, userId) {
  const ext = file.name?.split('.').pop() || 'jpg'
  const path = `avatars/${userId}-${Date.now()}.${ext}`
  const { error } = await supabase.storage.from('media').upload(path, file, {
    contentType: file.type || 'image/jpeg',
    upsert: true,
  })
  if (error) throw error
  const { data } = supabase.storage.from('media').getPublicUrl(path)
  return data.publicUrl
}

// ─────────────────────────────── Realtime ──────────────────────────────
// Все сообщения открытого диалога
export function subscribeConversation(convId, { onMessage, onMessageUpdate, onReaction }) {
  const channel = supabase
    .channel(`conv:${convId}`)
    .on('postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'messages', filter: `conversation_id=eq.${convId}` },
      (p) => onMessage?.(p.new))
    .on('postgres_changes',
      { event: 'UPDATE', schema: 'public', table: 'messages', filter: `conversation_id=eq.${convId}` },
      (p) => onMessageUpdate?.(p.new))
    .on('postgres_changes',
      { event: '*', schema: 'public', table: 'message_reactions' },
      (p) => onReaction?.(p))
    .subscribe()
  return () => supabase.removeChannel(channel)
}

// Обновления списка бесед — на любые новые сообщения (RLS отдаст только мои)
export function subscribeMyMessages(cb) {
  const channel = supabase
    .channel('my-messages')
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, (p) => cb(p.new))
    .subscribe()
  return () => supabase.removeChannel(channel)
}

// «печатает…» — через broadcast, без записи в БД
export function typingChannel(convId) {
  return supabase.channel(`typing:${convId}`, { config: { broadcast: { self: false } } })
}

// Presence heartbeat — обновляем last_seen раз в 30 c
export function startPresenceHeartbeat(userId) {
  const beat = () =>
    supabase.from('profiles').update({ last_seen: new Date().toISOString() }).eq('id', userId)
  beat()
  const iv = setInterval(beat, 30000)
  const onVis = () => document.visibilityState === 'visible' && beat()
  document.addEventListener('visibilitychange', onVis)
  return () => {
    clearInterval(iv)
    document.removeEventListener('visibilitychange', onVis)
  }
}
