import 'server-only'
import { createClient } from '@supabase/supabase-js'
import { allowAuthAttempt } from './security'

export async function verifyAdminPassword(id: string, email: string, password: string) {
  if (!password || password.length > 1024 || !await allowAuthAttempt('reauthenticate', id)) return false

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !key) throw new Error('Supabase session configuration is missing.')

  const isolated = createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } })
  const { data, error } = await isolated.auth.signInWithPassword({ email, password })
  if (error) return false
  const { error: logoutError } = await isolated.auth.signOut({ scope: 'local' })
  return !logoutError && data.user.id === id
}
