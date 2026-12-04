import 'server-only'
import { createSupabaseServiceClient } from '../../../lib/supabase/server'

export type ActivityEventRow = {
  id: string
  type: string
  actor_id: string | null
  actor_name: string | null
  actor_email: string | null
  summary: string
  ref: string | null
  created_at: string
}

export type RightNowMetrics = {
  usersOnline: number
  receiptsToday: number
  updatesLastHour: number
  pendingTopups: number
}

function lagosDayStartIso() {
  const lagosOffset = 60 * 60_000
  const now = new Date(Date.now() + lagosOffset)
  now.setUTCHours(0, 0, 0, 0)
  return new Date(now.getTime() - lagosOffset).toISOString()
}

export async function loadActivityEvents(after?: { date: string; id: string }) {
  const client = createSupabaseServiceClient()
  let query = client.from('activity_events').select('id,type,actor_id,summary,ref,created_at')
    .order('created_at', { ascending: !!after }).order('id', { ascending: !!after }).limit(after ? 200 : 60)
  if (after) query = query.or(`created_at.gt.${after.date},and(created_at.eq.${after.date},id.gt.${after.id})`)
  const { data, error } = await query
  if (error) throw new Error('Unable to load activity events.')
  const ids = [...new Set(data.flatMap(event => event.actor_id ? [event.actor_id as string] : []))]
  const actors = ids.length ? await client.from('users').select('id,name,email').in('id', ids) : null
  if (actors?.error) throw new Error('Unable to load activity actors.')
  const byId = new Map(actors?.data?.map(actor => [actor.id, actor]))
  return data.map((row): ActivityEventRow => ({
    ...row,
    actor_name: byId.get(row.actor_id)?.name ?? null,
    actor_email: byId.get(row.actor_id)?.email ?? null,
  }))
}

export async function loadActivityData(): Promise<{
  events: ActivityEventRow[]
  rightNow: RightNowMetrics
}> {
  const client = createSupabaseServiceClient()
  const oneHourAgo = new Date(Date.now() - 60 * 60_000).toISOString()
  const todayStart = lagosDayStartIso()

  const [eventsRes, onlineRes, receiptsRes, updatesRes, topupsRes] = await Promise.all([
    loadActivityEvents(),
    client.rpc('atlas_active_sessions'),
    client
      .from('receipts')
      .select('id', { count: 'exact', head: true })
      .is('voided_at', null)
      .gte('created_at', todayStart),
    client
      .from('shipment_updates')
      .select('id', { count: 'exact', head: true })
      .gte('created_at', oneHourAgo),
    client
      .from('topups')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'pending'),
  ])

  if (onlineRes.error || receiptsRes.error || updatesRes.error || topupsRes.error) {
    throw new Error('Unable to load live activity.')
  }

  return {
    events: eventsRes,
    rightNow: {
      usersOnline: Array.isArray(onlineRes.data) ? onlineRes.data.length : 0,
      receiptsToday: receiptsRes.count ?? 0,
      updatesLastHour: updatesRes.count ?? 0,
      pendingTopups: topupsRes.count ?? 0,
    },
  }
}
