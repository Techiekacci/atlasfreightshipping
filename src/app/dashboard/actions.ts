'use server'

import { revalidatePath } from 'next/cache'
import { requireAccount } from '../../lib/auth/account'
import { field, type FormState } from '../../lib/auth/fields'
import { receiptIdPattern } from '../../lib/receipts/fields'
import { isStage } from '../../lib/shipments/stages'
import { createSupabaseServiceClient } from '../../lib/supabase/server'

const allowedFields = new Set(['shipmentId', 'expectedStage', 'expectedLocation', 'stage', 'location', 'note'])

export async function updateShipment(_state: FormState, form: FormData): Promise<FormState> {
  const account = await requireAccount(true)
  if (account.role !== 'user' && account.role !== 'super_admin') return { error: 'Shipment updates are unavailable.' }
  if (Array.from(form.keys()).some(key => !allowedFields.has(key) && !key.startsWith('$ACTION_'))) {
    return { error: 'Only the stage and in-transit location can be changed.' }
  }

  const shipmentId = field(form, 'shipmentId')
  const expectedStage = field(form, 'expectedStage')
  const expectedLocation = field(form, 'expectedLocation')
  const stage = field(form, 'stage')
  const location = field(form, 'location').trim()
  const note = field(form, 'note').trim()
  if (!receiptIdPattern.test(shipmentId) || !isStage(expectedStage) || !isStage(stage)
    || !expectedLocation || expectedLocation.length > 120 || location.length > 120 || note.length > 500) {
    return { error: 'Check the stage, location, and note, then try again.' }
  }

  const { data, error } = await createSupabaseServiceClient().rpc('update_atlas_shipment', {
    account_id: account.id,
    shipment_id: shipmentId,
    expected_stage: expectedStage,
    expected_location: expectedLocation,
    desired_stage: stage,
    desired_location: location || null,
    update_note: note || null,
  })
  if (error) return { error: 'The update could not be saved. Try again.' }
  if (data === 'stale') {
    revalidatePath('/dashboard')
    return { error: 'This shipment changed. Review the current status and try again.' }
  }
  if (data === 'invalid_stage') return { error: 'Move forward one stage at a time.' }
  if (data === 'locked_location') return { error: 'You can only edit the location for In transit.' }
  if (data === 'invalid_location') return { error: 'Enter the current city or area for In transit.' }
  if (data === 'no_change') return { error: 'Choose a different location or move to the next stage.' }
  if (data !== 'updated') return { error: 'This shipment is unavailable or already delivered.' }

  revalidatePath('/dashboard')
  revalidatePath('/track/[number]', 'page')
  return { success: true }
}
