import 'server-only'
import { createSupabaseServiceClient } from '../../../lib/supabase/server'
import { stages } from '../../../lib/shipments/stages'

const pageSize = 500
const lagosOffset = 60 * 60 * 1000

async function readAll<T extends { id: string }>(
  read: (after: string | null) => PromiseLike<{ data: T[] | null; error: unknown }>,
) {
  const rows: T[] = []
  let after: string | null = null
  for (;;) {
    const result = await read(after)
    if (result.error || !result.data) throw new Error('Unable to load dashboard totals.')
    rows.push(...result.data)
    if (result.data.length < pageSize) return rows
    after = result.data[result.data.length - 1].id
  }
}

export async function getOverview(now = new Date()) {
  const client = createSupabaseServiceClient()
  const lagos = new Date(now.getTime() + lagosOffset)
  const monthStart = (offset: number) => new Date(Date.UTC(lagos.getUTCFullYear(), lagos.getUTCMonth() + offset, 1) - lagosOffset)
  const periods = Array.from({ length: 6 }, (_, index) => monthStart(index - 5))

  const [balances, movements, recent, pending, counts] = await Promise.all([
    readAll(after => {
      const query = client.from('users').select('id,balance').order('id').limit(pageSize)
      return after ? query.gt('id', after) : query
    }),
    readAll(after => {
      const query = client.from('balance_transactions').select('id,type,amount,created_at')
        .in('type', ['topup', 'shipment_fee']).gte('created_at', periods[0].toISOString())
        .lte('created_at', now.toISOString()).order('id').limit(pageSize)
      return after ? query.gt('id', after) : query
    }),
    client.from('balance_transactions').select('id,type,amount,note,created_at')
      .order('created_at', { ascending: false }).order('id', { ascending: false }).limit(7),
    client.from('topups').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
    Promise.all(stages.map(async stage => {
      const result = await client.from('shipments')
        .select('id,receipts!inner(voided_at)', { count: 'exact', head: true })
        .is('deleted_at', null).is('receipts.voided_at', null).eq('status', stage)
      if (result.error || result.count === null) throw new Error('Unable to load shipment counts.')
      return { stage, count: result.count }
    })),
  ])
  if (recent.error || pending.error || pending.count === null) throw new Error('Unable to load recent balance activity.')

  const months = periods.map(start => ({ start, topups: 0, fees: 0 }))
  for (const entry of movements) {
    const date = new Date(entry.created_at).getTime()
    const month = months.findLast(period => period.start.getTime() <= date)
    if (!month) continue
    const cents = Math.round(Number(entry.amount) * 100)
    if (entry.type === 'topup') month.topups += cents
    if (entry.type === 'shipment_fee') month.fees -= cents
  }
  return {
    balance: balances.reduce((total, user) => total + Math.round(Number(user.balance) * 100), 0) / 100,
    pending: pending.count,
    recent: recent.data,
    months,
    counts,
  }
}

export async function searchOverview(term: string) {
  const client = createSupabaseServiceClient()
  if (/^AFS-[A-Z0-9]{8}$/i.test(term)) {
    const { data, error } = await client.from('shipments').select('tracking_number,status')
      .eq('tracking_number', term.toUpperCase()).is('deleted_at', null).maybeSingle()
    if (error) throw new Error('Unable to search shipments.')
    return data ? { kind: 'shipment' as const, ...data } : null
  }
  if (/^RCP-\d{8}-\d+$/i.test(term)) {
    const { data, error } = await client.from('receipts').select('number,created_at')
      .eq('number', term.toUpperCase()).is('voided_at', null).maybeSingle()
    if (error) throw new Error('Unable to search receipts.')
    return data ? { kind: 'receipt' as const, ...data } : null
  }
  if (!term.includes('@')) return null
  const { data, error } = await client.from('users').select('name,email,status')
    .eq('email', term.toLowerCase()).is('deleted_at', null).maybeSingle()
  if (error) throw new Error('Unable to search accounts.')
  return data ? { kind: 'account' as const, ...data } : null
}
