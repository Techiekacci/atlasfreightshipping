import 'server-only'
import { createSupabaseServiceClient } from '../../../lib/supabase/server'

export const pageSize = 20
const summaryColumns = 'id,number,sender_name,receiver_name,destination,fee,created_at,voided_at'

export async function listReceipts(term: string, status: string, page: number) {
  const offset = (page - 1) * pageSize
  let query = createSupabaseServiceClient().from('receipts')
    .select(`${summaryColumns},owner_match:users()`, { count: 'exact' })
    .order('created_at', { ascending: false }).order('id', { ascending: false })
    .range(offset, offset + pageSize - 1)
  if (status === 'valid') query = query.is('voided_at', null)
  if (status === 'voided') query = query.not('voided_at', 'is', null)
  if (term) {
    const escaped = term.replace(/[\\%_*]/g, '\\$&').replace(/\\/g, '\\\\').replace(/"/g, '\\"')
    const pattern = `"%${escaped}%"`
    query = query.or(`name.ilike.${pattern}`, { referencedTable: 'owner_match' })
      .or(`number.ilike.${pattern},sender_name.ilike.${pattern},receiver_name.ilike.${pattern},owner_match.not.is.null`)
  }
  const { data, count, error } = await query
  if (error?.code === 'PGRST103') return { receipts: [], count: 0 }
  if (error) throw new Error('Unable to load receipts.')
  return { receipts: data, count: count ?? 0 }
}

export async function getReceipt(id: string) {
  const client = createSupabaseServiceClient()
  const { data: receipt, error } = await client.from('receipts')
    .select(`${summaryColumns},user_id,sender_phone,sender_address,receiver_phone,receiver_address,items,weight,declared_value,origin`)
    .eq('id', id).maybeSingle()
  if (error) throw new Error('Unable to load the receipt.')
  if (!receipt) return null

  const [owner, shipment] = await Promise.all([
    client.from('users').select('id,name,email,deleted_at').eq('id', receipt.user_id).maybeSingle(),
    client.from('shipments').select('id,tracking_number,status,deleted_at').eq('receipt_id', id).maybeSingle(),
  ])
  if (owner.error || shipment.error) throw new Error('Unable to load the receipt links.')
  return { receipt, owner: owner.data, shipment: shipment.data }
}
