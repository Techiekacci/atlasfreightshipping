'use server'

import { revalidatePath } from 'next/cache'
import { requireSuperAdmin } from '../../../lib/auth/account'
import { moneyPattern } from '../../../lib/receipts/fields'
import { createSupabaseServiceClient } from '../../../lib/supabase/server'

async function updateSettings(changes: Record<string, unknown>) {
  const admin = await requireSuperAdmin(true)
  const { data, error } = await createSupabaseServiceClient().rpc('save_atlas_settings', {
    administrator_id: admin.id,
    changes,
  })
  if (error || !data) throw new Error('Unable to save settings.')
  revalidatePath('/admin/pricing')
  revalidatePath('/admin/alerts')
}

function amount(form: FormData, key: string) {
  const value = String(form.get(key) ?? '').trim()
  if (!moneyPattern.test(value)) throw new Error('Enter a non-negative amount with up to two decimal places.')
  return Number(value)
}

export async function savePricingAction(form: FormData) {
  await updateSettings({
    shipping_fee: amount(form, 'shipping_fee'),
    minimum_topup: amount(form, 'minimum_topup'),
  })
}

export async function savePaymentDetailsAction(form: FormData) {
  const keys = ['bank_name', 'account_name', 'account_number', 'crypto_network', 'crypto_address']
  await updateSettings({
    payment_details: Object.fromEntries(keys.map(key => [key, String(form.get(key) ?? '').trim()])),
  })
}

export async function saveAlertThresholdsAction(form: FormData) {
  const keys = ['failed_login_count', 'failed_login_minutes', 'stuck_days', 'location_days']
  const values = keys.map(key => {
    const value = String(form.get(key) ?? '').trim()
    if (!/^[1-9]\d{0,5}$/.test(value)) throw new Error('Enter a positive whole number for each alert threshold.')
    return [key, Number(value)]
  })
  await updateSettings({ alert_thresholds: Object.fromEntries(values) })
}
