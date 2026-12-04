import 'server-only'
import { createSupabaseServiceClient } from '../../../lib/supabase/server'

export const pageSize = 20
export const categories = {
  security: ['failed_logins'],
  shipments: ['shipment_stuck', 'no_location_update'],
  balances: ['low_balance'],
} as const
export type Category = keyof typeof categories
export type AlertStatus = 'open' | 'resolved' | 'all'

export const titles: Record<string, string> = {
  failed_logins: 'Repeated failed logins',
  shipment_stuck: 'Shipment stuck',
  no_location_update: 'No location update',
  low_balance: 'Low balance',
}

export async function openAlertCount() {
  const { count, error } = await createSupabaseServiceClient().from('alerts')
    .select('id', { count: 'exact', head: true }).eq('status', 'open')
  return error ? null : count
}

export async function listAlerts(category: Category | null, status: AlertStatus, page: number) {
  const client = createSupabaseServiceClient()
  const offset = (page - 1) * pageSize
  const lagosOffset = 60 * 60_000
  const weekStart = new Date(Date.now() + lagosOffset)
  weekStart.setUTCHours(0, 0, 0, 0)
  weekStart.setUTCDate(weekStart.getUTCDate() - (weekStart.getUTCDay() + 6) % 7)
  const since = new Date(weekStart.getTime() - lagosOffset).toISOString()

  let query = client.from('alerts').select('id,type,severity,target_type,target_id,message,status,resolved_at,created_at', { count: 'exact' })
    .order('severity_rank').order('created_at', { ascending: false }).order('id', { ascending: false })
    .range(offset, offset + pageSize - 1)
  if (category) query = query.in('type', categories[category])
  if (status !== 'all') query = query.eq('status', status)

  const [list, open, high, resolved] = await Promise.all([
    query,
    client.from('alerts').select('id', { count: 'exact', head: true }).eq('status', 'open'),
    client.from('alerts').select('id', { count: 'exact', head: true }).eq('status', 'open').eq('severity', 'high'),
    client.from('alerts').select('id', { count: 'exact', head: true }).eq('status', 'resolved').gte('resolved_at', since),
  ])
  if ((list.error && list.error.code !== 'PGRST103') || open.error || high.error || resolved.error) {
    throw new Error('Unable to load alerts.')
  }
  return { alerts: list.data ?? [], total: list.count ?? 0, open: open.count ?? 0, high: high.count ?? 0, resolved: resolved.count ?? 0 }
}
