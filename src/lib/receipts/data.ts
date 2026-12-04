import 'server-only'
import { createSupabaseServiceClient } from '../supabase/server'
import { moneyPattern } from './fields'

export async function getShippingFee() {
  const { data, error } = await createSupabaseServiceClient()
    .from('settings').select('value').eq('key', 'shipping_fee').single()
  if (error || !moneyPattern.test(String(data?.value))) return null
  return Number(data.value)
}

export async function getReceiptTicket(accountId: string, receiptId: string) {
  const client = createSupabaseServiceClient()
  const { data: receipt, error } = await client.from('receipts')
    .select('number, created_at, sender_name, sender_phone, receiver_name, receiver_phone, items, weight, declared_value, origin, destination, fee')
    .eq('id', receiptId).eq('user_id', accountId).is('voided_at', null).maybeSingle()
  if (error) throw new Error('Unable to load the receipt.')
  if (!receipt) return null

  const { data: shipment, error: shipmentError } = await client.from('shipments')
    .select('tracking_number')
    .eq('receipt_id', receiptId).eq('user_id', accountId).is('deleted_at', null).maybeSingle()
  if (shipmentError) throw new Error('Unable to load the shipment.')
  return shipment ? { receipt, shipment } : null
}
