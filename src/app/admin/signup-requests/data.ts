import 'server-only'
import { createSupabaseServiceClient } from '../../../lib/supabase/server'

export const pageSize = 20
export const labels = { pending: 'New', contacted: 'Contacted', created: 'Account created', all: 'All' } as const
export type RequestFilter = keyof typeof labels

export async function listSignupRequests(term: string, status: RequestFilter, page: number) {
  const offset = (page - 1) * pageSize
  let query = createSupabaseServiceClient().from('signup_requests')
    .select('id,name,email,phone,message,status,created_at', { count: 'exact' })
    .order('created_at', { ascending: false }).order('id', { ascending: false })
    .range(offset, offset + pageSize - 1)
  if (status === 'pending') query = query.in('status', ['pending', 'new'])
  if (status === 'contacted' || status === 'created') query = query.eq('status', status)
  if (term) {
    const escaped = term.replace(/[\\%_*]/g, '\\$&').replace(/\\/g, '\\\\').replace(/"/g, '\\"')
    const pattern = `"%${escaped}%"`
    query = query.or(`name.ilike.${pattern},email.ilike.${pattern},phone.ilike.${pattern}`)
  }
  const { data, error, count } = await query
  if (error?.code === 'PGRST103') return { requests: [], count: 0 }
  if (error) throw new Error('Unable to load signup requests.')
  return { requests: data, count: count ?? 0 }
}
