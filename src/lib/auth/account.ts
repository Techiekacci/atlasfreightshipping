import 'server-only'
import { redirect, notFound } from 'next/navigation'
import { createSupabaseServiceClient } from '../supabase/server'
import { createSupabaseSessionClient } from '../supabase/session'

export type AccountPath = '/' | '/account' | '/dashboard' | '/change-password' | '/admin/create-account' | '/admin/overview'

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
  if (account.role === 'super_admin') await requireAdminMfa(writable)
  return account
}

export async function requireSuperAdmin(writable = false, page: AccountPath = '/admin/create-account') {
  const account = await getActiveAccount(writable, page)
  if (!account || account.role !== 'super_admin') notFound()
  if (account.must_change_password) redirect('/change-password')
  await requireAdminMfa(writable)
  return account
}

export async function requireAdminOrSupport(writable = false) {
  const account = await getActiveAccount(writable, '/admin/create-account')
  if (!account || (account.role !== 'super_admin' && account.role !== 'support')) notFound()
  if (account.must_change_password) redirect('/change-password')
  if (account.role === 'super_admin') await requireAdminMfa(writable)
  return account
}

export async function hasAdminMfa(writable = false) {
  const client = await createSupabaseSessionClient(writable)
  const { data, error } = await client.auth.getClaims()
  if (error || data?.claims.aal !== 'aal2') return false
  const assurance = await client.auth.mfa.getAuthenticatorAssuranceLevel()
  return !assurance.error && assurance.data.nextLevel === 'aal2'
}

async function requireAdminMfa(writable: boolean) {
  if (!await hasAdminMfa(writable)) redirect('/admin/access/verify')
}
