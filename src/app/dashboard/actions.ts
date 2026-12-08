'use server'

import { revalidatePath } from 'next/cache'
import { requireAccount } from '../../lib/auth/account'
import { field, type FormState } from '../../lib/auth/fields'
import { receiptIdPattern } from '../../lib/receipts/fields'
import { isStage } from '../../lib/shipments/stages'
import { createSupabaseServiceClient } from '../../lib/supabase/server'

const allowedFields = new Set([
  'shipmentId', 'expectedStage', 'expectedLocation', 'expectedPublicUpdate', 'expectedPublicDescription',
  'stage', 'location', 'note', 'publicUpdate', 'publicDescription',
])

export async function updateShipment(_state: FormState, form: FormData): Promise<FormState> {
  const account = await requireAccount(true)
  if (account.role !== 'user' && account.role !== 'super_admin') return { error: 'Shipment updates are unavailable.' }
  if (Array.from(form.keys()).some(key => !allowedFields.has(key) && !key.startsWith('$ACTION_'))) {
    return { error: 'Only shipment stages, in-transit details, and notes can be updated.' }
  }

  const shipmentId = field(form, 'shipmentId')
  const expectedStage = field(form, 'expectedStage')
  const expectedLocation = field(form, 'expectedLocation')
  const stage = field(form, 'stage')
  const location = field(form, 'location').trim()
  const note = field(form, 'note').trim()
  const expectedPublicUpdate = field(form, 'expectedPublicUpdate')
  const publicUpdate = field(form, 'publicUpdate').trim()
  const expectedPublicDescription = field(form, 'expectedPublicDescription')
  const publicDescription = field(form, 'publicDescription').trim()
  if (!receiptIdPattern.test(shipmentId) || !isStage(expectedStage) || !isStage(stage)
    || !expectedLocation || expectedLocation.length > 120 || location.length > 120 || note.length > 500
    || publicUpdate.length > 120 || expectedPublicUpdate.length > 120
    || publicDescription.length > 300 || expectedPublicDescription.length > 300) {
    return { error: 'Check the stage, location, public title, description, and note, then try again.' }
  }

  if ((publicUpdate || publicDescription) && stage !== 'in_transit') return { error: 'Public update text can only be edited during transit.' }

  const hasDescription = Boolean(expectedPublicDescription || publicDescription)

  const { data, error } = await createSupabaseServiceClient().rpc('update_atlas_shipment', {
    account_id: account.id,
    shipment_id: shipmentId,
    expected_stage: expectedStage,
    expected_location: expectedLocation,
    desired_stage: stage,
    desired_location: location || null,
    update_note: note || null,
    ...(expectedPublicUpdate || publicUpdate || hasDescription ? {
      expected_public_update: expectedPublicUpdate || null,
      desired_public_update: publicUpdate || null,
    } : {}),
    ...(hasDescription ? {
      expected_public_description: expectedPublicDescription || null,
      desired_public_description: publicDescription || null,
    } : {}),
  })
  if (error?.code === 'PGRST202' && (publicUpdate || hasDescription)) return { error: 'Public update text is unavailable until the tracking database update is applied.' }
  if (error) return { error: 'The update could not be saved. Try again.' }
  if (data === 'stale') {
    revalidatePath('/dashboard')
    if (account.role === 'super_admin') revalidatePath(`/admin/shipments/${shipmentId}`)
    return { error: 'This shipment changed. Review the current status and try again.' }
  }
  if (data === 'invalid_stage') return { error: 'Move forward one stage at a time.' }
  if (data === 'locked_location') return { error: 'You can only edit the location for In transit.' }
  if (data === 'invalid_location') return { error: 'Enter the current city or area for In transit.' }
  if (data === 'no_change') return { error: 'Change the location or public update text, or move to the next stage.' }
  if (data === 'invalid_public_update') return { error: 'Use up to 120 characters for the title and 300 for the description.' }
  if (data !== 'updated') return { error: 'This shipment is unavailable or already delivered.' }

  revalidatePath('/dashboard')
  if (account.role === 'super_admin') {
    revalidatePath('/admin/shipments')
    revalidatePath(`/admin/shipments/${shipmentId}`)
  }
  revalidatePath('/track/[number]', 'page')
  return { success: true }
}

export async function editShipmentDates(_state: FormState, form: FormData): Promise<FormState> {
  const account = await getActiveAccount(true)
  if (!account) return { error: 'Sign in again to edit shipment dates.' }

  const shipmentId = String(form.get('shipmentId') ?? '')
  if (!receiptIdPattern.test(shipmentId)) return { error: 'Shipment not found.' }

  const datePattern = /^\d{4}-\d{2}-\d{2}$/
  const createdDate = String(form.get('createdDate') ?? '').trim()
  const arrivalDate = String(form.get('arrivalDate') ?? '').trim()
  if (createdDate && !datePattern.test(createdDate)) return { error: 'Enter a valid shipment date.' }
  if (arrivalDate && !datePattern.test(arrivalDate)) return { error: 'Enter a valid arrival date.' }

  const client = createSupabaseServiceClient()
  const { data: shipment, error: loadError } = await client
    .from('shipments')
    .select('id, receipt_id')
    .eq('id', shipmentId)
    .eq('user_id', account.id)
    .is('deleted_at', null)
    .maybeSingle()
  if (loadError || !shipment) return { error: 'Shipment not found.' }

  const shipmentUpdates: Record<string, string | null> = {
    eta: arrivalDate ? `${arrivalDate}T12:00:00Z` : null,
  }
  const tasks: PromiseLike<unknown>[] = []

  if (createdDate) {
    const iso = `${createdDate}${new Date().toISOString().slice(10)}`
    shipmentUpdates.created_at = iso
    tasks.push(
      client.from('receipts').update({ created_at: iso }).eq('id', shipment.receipt_id).eq('user_id', account.id),
      client.from('shipment_updates').update({ created_at: iso }).eq('shipment_id', shipment.id).eq('stage', 'pending'),
    )
  }

  tasks.push(client.from('shipments').update(shipmentUpdates).eq('id', shipment.id).eq('user_id', account.id))
  await Promise.all(tasks)

  revalidatePath('/dashboard')
  revalidatePath('/track/[number]', 'page')
  revalidatePath(`/ticket/${shipment.receipt_id}`)
  return { success: true }
}

export async function deleteShipment(_state: FormState, form: FormData): Promise<FormState> {
  const account = await requireAccount(true)
  const id = field(form, 'shipmentId')
  if (account.role !== 'user' || !receiptIdPattern.test(id)) return { error: 'This shipment is unavailable.' }

  const { data, error } = await createSupabaseServiceClient().from('shipments')
    .update({ deleted_at: new Date().toISOString() })
    .eq('id', id)
    .eq('user_id', account.id)
    .is('deleted_at', null)
    .select('id')
    .maybeSingle()

  if (error) return { error: 'The shipment could not be deleted. Try again.' }
  if (!data) return { error: 'This shipment is unavailable or has already been deleted.' }

  revalidatePath('/dashboard')
  revalidatePath('/track/[number]', 'page')
  return { success: true }
}
