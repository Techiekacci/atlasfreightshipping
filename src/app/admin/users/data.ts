import 'server-only'
import { createSupabaseServiceClient } from '../../../lib/supabase/server'

export const pageSize = 20
export const roleLabels: Record<string, string> = { user: 'User', support: 'Support', super_admin: 'Super admin' }
export const statusLabels: Record<string, string> = { active: 'Active', inactive: 'Disabled' }

export async function getUsers(term: string, status: string, page: number) {
  const offset = (page - 1) * pageSize
  let query = createSupabaseServiceClient().from('users')
    .select('id,name,email,role,balance,status', { count: 'exact' }).is('deleted_at', null)
    .order('name').order('id').range(offset, offset + pageSize - 1)
  if (status) query = query.eq('status', status)
  if (term) {
    const escaped = term.replace(/[\\%_*]/g, '\\$&').replace(/\\/g, '\\\\').replace(/"/g, '\\"')
    query = query.or(`name.ilike."%${escaped}%",email.ilike."%${escaped}%"`)
  }
  const result = await query
  if (result.error?.code === 'PGRST103') return { users: [], count: 0 }
  if (result.error) throw new Error('Unable to load users.')
  return { users: result.data, count: result.count ?? 0 }
}

export async function getUserProfile(id: string, tab: 'summary' | 'shipments' | 'receipts', page: number) {
  const client = createSupabaseServiceClient()
  const profile = await client.from('users').select('id,name,email,role,balance,status,must_change_password')
    .eq('id', id).is('deleted_at', null).maybeSingle()
  if (profile.error) throw new Error('Unable to load the user profile.')
  if (!profile.data) return null

  const offset = (page - 1) * pageSize
  const shipmentQuery = client.from('shipments')
    .select('tracking_number,status,origin,destination,receipts!inner(voided_at)', { count: 'exact', head: tab !== 'shipments' })
    .eq('user_id', id).is('deleted_at', null).is('receipts.voided_at', null)
  const receiptQuery = client.from('receipts')
    .select('number,created_at,fee', { count: 'exact', head: tab !== 'receipts' })
    .eq('user_id', id).is('voided_at', null)
  const [shipments, receipts, login] = await Promise.all([
    tab === 'shipments' ? shipmentQuery.order('created_at', { ascending: false }).order('id', { ascending: false }).range(offset, offset + pageSize - 1) : shipmentQuery,
    tab === 'receipts' ? receiptQuery.order('created_at', { ascending: false }).order('id', { ascending: false }).range(offset, offset + pageSize - 1) : receiptQuery,
    client.from('activity_events').select('created_at').eq('actor_id', id).eq('type', 'login')
      .order('created_at', { ascending: false }).limit(1).maybeSingle(),
  ])
  if ([shipments.error, receipts.error].some(error => error && error.code !== 'PGRST103') || login.error) {
    throw new Error('Unable to load the user activity.')
  }
  return {
    user: profile.data,
    shipments: shipments.data ?? [],
    receipts: receipts.data ?? [],
    shipmentCount: shipments.count ?? 0,
    receiptCount: receipts.count ?? 0,
    lastLogin: login.data?.created_at ?? null,
  }
}
