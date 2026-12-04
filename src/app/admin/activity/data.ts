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

export async function loadActivityData(): Promise<{
  events: ActivityEventRow[]
  rightNow: RightNowMetrics
}> {
  const client = createSupabaseServiceClient()
  const fifteenMinsAgo = new Date(Date.now() - 15 * 60_000).toISOString()
  const oneHourAgo = new Date(Date.now() - 60 * 60_000).toISOString()
  const todayStart = lagosDayStartIso()

  const [eventsRes, onlineRes, receiptsRes, updatesRes, topupsRes] = await Promise.all([
    client
      .from('activity_events')
      .select('id,type,actor_id,summary,ref,created_at')
      .order('created_at', { ascending: false })
      .limit(60),
    client
      .from('activity_events')
      .select('actor_id')
      .gte('created_at', fifteenMinsAgo)
      .not('actor_id', 'is', null),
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

  if (eventsRes.error || onlineRes.error || receiptsRes.error || updatesRes.error || topupsRes.error) {
    throw new Error('Unable to load live activity.')
  }

  const rawEvents = eventsRes.data ?? []
  const actorIds = Array.from(new Set(rawEvents.map((e) => e.actor_id).filter((id): id is string => Boolean(id))))

  const actorMap = new Map<string, { name: string; email: string }>()
  if (actorIds.length > 0) {
    const { data: users } = await client.from('users').select('id,name,email').in('id', actorIds)
    for (const user of users ?? []) {
      actorMap.set(user.id, { name: user.name, email: user.email })
    }
  }

  const events: ActivityEventRow[] = rawEvents.map((row) => {
    const actor = row.actor_id ? actorMap.get(row.actor_id) : undefined
    return {
      id: row.id,
      type: row.type,
      actor_id: row.actor_id,
      actor_name: actor?.name ?? null,
      actor_email: actor?.email ?? null,
      summary: row.summary,
      ref: row.ref,
      created_at: row.created_at,
    }
  })

  const onlineActors = new Set((onlineRes.data ?? []).map((r) => r.actor_id).filter(Boolean))

  return {
    events,
    rightNow: {
      usersOnline: onlineActors.size,
      receiptsToday: receiptsRes.count ?? 0,
      updatesLastHour: updatesRes.count ?? 0,
      pendingTopups: topupsRes.count ?? 0,
    },
  }
}
