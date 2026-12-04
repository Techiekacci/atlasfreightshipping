import 'server-only'
import { createSupabaseServiceClient } from '../../../lib/supabase/server'

export const pageSize = 20
export const transactionLabels = {
  topup: 'Top-up',
  shipment_fee: 'Shipment fee',
  admin_credit: 'Admin credit',
  admin_debit: 'Admin debit',
  refund: 'Refund',
}
export type TransactionType = keyof typeof transactionLabels

type Entry = {
  id: string
  type: TransactionType
  amount: number
  note: string | null
  created_at: string
  related_id: string | null
  account: { id: string; name: string; email: string; deleted_at: string | null }
}

export async function listTransactions(account: string, type: TransactionType | null, page: number) {
  const client = createSupabaseServiceClient()
  const offset = (page - 1) * pageSize
  let query = client.from('balance_transactions')
    .select('id,type,amount,note,created_at,related_id,account:users!balance_transactions_user_id_fkey!inner(id,name,email,deleted_at)', { count: 'exact' })
    .order('created_at', { ascending: false }).order('id', { ascending: false })
    .range(offset, offset + pageSize - 1)
  if (type) query = query.eq('type', type)
  if (account) {
    const escaped = account.replace(/[\\%_*]/g, '\\$&').replace(/\\/g, '\\\\').replace(/"/g, '\\"')
    query = query.or(`name.ilike."%${escaped}%",email.ilike."%${escaped}%"`, { referencedTable: 'account' })
  }

  const { data, error, count } = await query.overrideTypes<Entry[], { merge: false }>()
  if (error?.code === 'PGRST103') return { entries: [], count: 0 }
  if (error) throw new Error('Unable to load transactions.')

  const ids = [...new Set(data.flatMap(entry => entry.type === 'shipment_fee' && entry.related_id ? [entry.related_id] : []))]
  const receipts = new Map<string, string>()
  if (ids.length) {
    const result = await client.from('receipts').select('id,number').in('id', ids)
    if (result.error) throw new Error('Unable to load related receipts.')
    for (const receipt of result.data) receipts.set(receipt.id, receipt.number)
  }

  return {
    entries: data.map(entry => ({
      ...entry,
      receiptNumber: entry.type === 'shipment_fee' && entry.related_id ? receipts.get(entry.related_id) : undefined,
    })),
    count: count ?? 0,
  }
}
