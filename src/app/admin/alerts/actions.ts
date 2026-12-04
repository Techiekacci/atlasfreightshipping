'use server'

import { revalidatePath } from 'next/cache'
import { requireSuperAdmin } from '../../../lib/auth/account'
import { field, type FormState } from '../../../lib/auth/fields'
import { receiptIdPattern } from '../../../lib/receipts/fields'
import { createSupabaseServiceClient } from '../../../lib/supabase/server'

export async function resolveAlert(_previous: FormState, form: FormData): Promise<FormState> {
  const admin = await requireSuperAdmin(true)
  const id = field(form, 'id')
  if (!receiptIdPattern.test(id)) return { error: 'This alert is unavailable.' }
  const { data, error } = await createSupabaseServiceClient().rpc('resolve_atlas_alert', {
    administrator_id: admin.id,
    alert_id: id,
  })
  if (error) return { error: 'The alert could not be resolved. Try again.' }
  revalidatePath('/admin/alerts')
  return data ? { success: true } : { error: 'This alert is no longer open.' }
}
