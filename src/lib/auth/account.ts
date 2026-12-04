import 'server-only'
import { redirect, notFound } from 'next/navigation'
import { createSupabaseServiceClient } from '../supabase/server'
import { createSupabaseSessionClient } from '../supabase/session'

export type AccountPath = '/account' | '/change-password' | '/admin/create-account'

export async function getActiveAccount(writable = false, page?: AccountPath) {
  let needsRefresh = false
  const client = await createSupabaseSessionClient(writable, () => { needsRefresh = true })
  const { data: { user } } = await client.auth.getUser()
  if (!user) return null
  if (needsRefresh && page) redirect(`/session-refresh?next=${encodeURIComponent(page)}`)

  const { data, error } = await createSupabaseServiceClient()
    .from('users')
    .select('id, name, email, role, balance, must_change_password')
    .eq('id', user.id)
    .eq('status', 'active')
    .is('deleted_at', null)
    .maybeSingle()

  if (error) throw new Error('Unable to read the account profile.')
  return data
}

export async function requireAccount(writable = false, page: AccountPath = '/account') {
  const account = await getActiveAccount(writable, page)
  if (!account) redirect('/login')
  if (account.must_change_password) redirect('/change-password')
  return account
}

export async function requireSuperAdmin(writable = false) {
  const account = await requireAccount(writable, '/admin/create-account')
  if (account.role !== 'super_admin') notFound()
  return account
}
