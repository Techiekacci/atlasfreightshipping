import 'server-only'
import { createSupabaseServiceClient } from '../../../lib/supabase/server'
import type { ShipmentStage } from '../../../lib/shipments/stages'

export const pageSize = 20
const fields = 'id,tracking_number,status,origin,destination,current_location,eta,created_at,owner:users(id,name,email,deleted_at),receipt:receipts!inner(number,voided_at)'

type Shipment = {
  id: string
  tracking_number: string
  status: string
  origin: string
  destination: string
  current_location: string
  eta: string | null
  created_at: string
  owner: { id: string; name: string; email: string; deleted_at: string | null } | null
  receipt: { number: string; voided_at: string | null }
}

type ShipmentUpdate = {
  id: string
  stage: string
  location: string
  note: string | null
  created_at: string
  author: { name: string } | null
}

export async function listShipments(term: string, stage: ShipmentStage | null, page: number) {
  const offset = (page - 1) * pageSize
  let query = createSupabaseServiceClient().from('shipments')
    .select(`${fields},owner_match:users()`, { count: 'exact' })
    .is('deleted_at', null).is('receipt.voided_at', null)
    .order('created_at', { ascending: false }).order('id', { ascending: false })
    .range(offset, offset + pageSize - 1)
  if (stage) query = query.eq('status', stage)
  if (term) {
    const escaped = term.replace(/[\\%_*]/g, '\\$&').replace(/\\/g, '\\\\').replace(/"/g, '\\"')
    const pattern = `"%${escaped}%"`
    query = query.or(`name.ilike.${pattern},email.ilike.${pattern}`, { referencedTable: 'owner_match' })
      .or(`tracking_number.ilike.${pattern},owner_match.not.is.null`)
  }
  const { data, count, error } = await query.overrideTypes<Shipment[], { merge: false }>()
  if (error?.code === 'PGRST103') return { shipments: [], count: 0 }
  if (error) throw new Error('Unable to load shipments.')
  return { shipments: data, count: count ?? 0 }
}

export async function getShipment(id: string, page: number) {
  const client = createSupabaseServiceClient()
  const { data: shipment, error } = await client.from('shipments').select(`${fields},receipt_id,public_update,public_update_description`)
    .eq('id', id).is('deleted_at', null).is('receipt.voided_at', null).maybeSingle()
    .overrideTypes<Shipment & { receipt_id: string; public_update: string | null; public_update_description: string | null }, { merge: false }>()
  if (error) throw new Error('Unable to load the shipment.')
  if (!shipment) return null

  const offset = (page - 1) * pageSize
  const updates = await client.from('shipment_updates')
    .select('id,stage,location,note,created_at,author:users(name)', { count: 'exact' })
    .eq('shipment_id', id).order('created_at', { ascending: false }).order('id', { ascending: false })
    .range(offset, offset + pageSize - 1)
    .overrideTypes<ShipmentUpdate[], { merge: false }>()
  if (updates.error && updates.error.code !== 'PGRST103') throw new Error('Unable to load the shipment history.')
  return { shipment, updates: updates.data ?? [], count: updates.count ?? 0 }
}
