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
  eta: string | null
}

type PublicTracking = Omit<OwnedShipment, 'id' | 'receipt_id'> & {
  created_at: string
  description: string
  weight: number
  receiver: string
  photo_path: string | null
  updates: Array<{ stage: ShipmentStage; location: string; created_at: string }>
}

export async function getPublicTracking(number: string) {
  const { data, error } = await createSupabaseServiceClient().rpc('get_atlas_public_tracking', { number })
  if (error) throw new Error('Unable to look up the shipment.')
  return data as PublicTracking | null
}

export const shipmentPageSize = 20

export async function getOwnedShipments(userId: string, number: string, status: ShipmentStage | null, page: number) {
  const offset = (page - 1) * shipmentPageSize
  let query = createSupabaseServiceClient().from('shipments')
    .select('id, receipt_id, tracking_number, status, origin, destination, current_location, eta, receipts!inner(voided_at)', { count: 'exact' })
    .eq('user_id', userId).is('deleted_at', null).is('receipts.voided_at', null)
    .order('created_at', { ascending: false }).order('id', { ascending: false })
    .range(offset, offset + shipmentPageSize - 1)
  if (number) query = query.ilike('tracking_number', `%${number}%`)
  if (status) query = query.eq('status', status)
  const { data, count, error } = await query
  if (error?.code === 'PGRST103') return { shipments: [], count: 0 }
  if (error) throw new Error('Unable to load your shipments.')
  return { shipments: data as OwnedShipment[], count: count ?? 0 }
}
