import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!url || !anonKey) {
  // Явная подсказка, если забыли создать .env.local
  console.error(
    'Не заданы VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY. ' +
      'Скопируйте .env.example в .env.local и подставьте ключи из Supabase.',
  )
}

export const supabase = createClient(url ?? '', anonKey ?? '')

// Логин → синтетический email для Supabase Auth
export const loginToEmail = (login) =>
  `${login.trim().toLowerCase()}@ebagram.app`
