import 'server-only'
import { createSupabaseServiceClient } from '../supabase/server'
import type { ShipmentStage } from './stages'

type OwnedShipment = {
  id: string
  receipt_id: string
  tracking_number: string
  status: ShipmentStage
  origin: string
  destination: string
  current_location: string
  public_update?: string | null
  public_update_description?: string | null
  eta: string | null
}

type PublicTracking = Omit<OwnedShipment, 'id' | 'receipt_id'> & {
  created_at: string
  description: string
  weight: number
  receiver: string
  photo_path: string | null
  updates: Array<{
    stage: ShipmentStage
    location: string
    created_at: string
    public_update?: string | null
    public_update_description?: string | null
  }>
}

export async function getPublicTracking(number: string) {
  const { data, error } = await createSupabaseServiceClient().rpc('get_atlas_public_tracking', { number })
  if (error) throw new Error('Unable to look up the shipment.')
  return data as PublicTracking | null
}

export async function getPublicShipmentParties(number: string) {
  const client = createSupabaseServiceClient()
  const receiptFields = 'receipt:receipts!inner(sender_name,sender_address,receiver_name,receiver_address),owner:users!inner(status)'
  const lookup = (selection: string) => client.from('shipments').select(selection)
    .eq('tracking_number', number).is('deleted_at', null).is('receipt.voided_at', null)
    .maybeSingle()
    .overrideTypes<{
      service_type?: 'shipping' | 'logistics'
      receipt: { sender_name: string; sender_address: string; receiver_name: string; receiver_address: string }
      owner: { status: string }
    }, { merge: false }>()
  let result = await lookup(`service_type,${receiptFields}`)
  if (result.error?.code === '42703' && result.error.message.includes('service_type')) {
    result = await lookup(receiptFields)
  }
  const { data, error } = result
  if (error) throw new Error('Unable to load the shipment details.')
  if (!data || data.owner?.status !== 'active') return null
  return { ...data.receipt, service: data.service_type ?? 'shipping' }
}

export const shipmentPageSize = 20

export async function getOwnedShipments(userId: string, number: string, status: ShipmentStage | null, page: number) {
  const offset = (page - 1) * shipmentPageSize
  const client = createSupabaseServiceClient()
  const columns = 'id, receipt_id, tracking_number, status, origin, destination, current_location, eta, created_at, receipts!inner(voided_at)'
  function shipmentsQuery(selection: string) {
    let query = client.from('shipments')
      .select(selection, { count: 'exact' })
      .eq('user_id', userId).is('deleted_at', null).is('receipts.voided_at', null)
      .order('created_at', { ascending: false }).order('id', { ascending: false })
      .range(offset, offset + shipmentPageSize - 1)
    if (number) query = query.ilike('tracking_number', `%${number}%`)
    if (status) query = query.eq('status', status)
    return query
  }

  let result = await shipmentsQuery(`${columns}, public_update, public_update_description`)
  if (result.error?.code === '42703' && result.error.message.includes('public_update_description')) {
    result = await shipmentsQuery(`${columns}, public_update`)
  }
  if (result.error?.code === '42703' && result.error.message.includes('public_update')) {
    result = await shipmentsQuery(columns)
  }
  const { data, count, error } = result
  if (error?.code === 'PGRST103') return { shipments: [], count: 0 }
  if (error) throw new Error('Unable to load your shipments.')
  return { shipments: (data ?? []) as unknown as OwnedShipment[], count: count ?? 0 }
}
