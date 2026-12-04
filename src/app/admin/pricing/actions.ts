'use server'

import { revalidatePath } from 'next/cache'
import { requireSuperAdmin } from '../../../lib/auth/account'
import { createSupabaseServiceClient } from '../../../lib/supabase/server'

async function updateSetting(
  key: string,
  value: unknown,
  summary: string,
) {
  const admin = await requireSuperAdmin()
  const client = createSupabaseServiceClient()

  const { data: existing } = await client
    .from('settings')
    .select('value')
    .eq('key', key)
    .maybeSingle()

  const { error } = await client
    .from('settings')
    .upsert({ key, value }, { onConflict: 'key' })

  if (error) {
    throw new Error(`Unable to update ${key}.`)
  }

  await Promise.all([
    client.from('audit_log').insert({
      actor_id: admin.id,
      action: 'setting_updated',
      target_type: 'setting',
      target_id: key,
      old_value: existing?.value ?? null,
      new_value: value,
    }),
    client.from('activity_events').insert({
      type: 'admin_action',
      actor_id: admin.id,
      summary,
      ref: key,
    }),
  ])

  revalidatePath('/admin/pricing')
  revalidatePath('/admin/alerts')
}

export async function savePricingAction(formData: FormData) {
  const shippingFee = Number(formData.get('shipping_fee'))
  const minimumTopup = Number(formData.get('minimum_topup'))

  if (!Number.isFinite(shippingFee) || shippingFee < 0) {
    throw new Error('Shipping fee must be a valid non-negative number.')
  }
  if (!Number.isFinite(minimumTopup) || minimumTopup < 0) {
    throw new Error('Minimum top-up must be a valid non-negative number.')
  }

  await updateSetting('shipping_fee', shippingFee, `Updated shipping fee to ₦${shippingFee.toLocaleString('en-NG')}`)
  await updateSetting('minimum_topup', minimumTopup, `Updated minimum top-up to ₦${minimumTopup.toLocaleString('en-NG')}`)
}

export async function savePaymentDetailsAction(formData: FormData) {
  const bankName = String(formData.get('bank_name') ?? '').trim()
  const accountName = String(formData.get('account_name') ?? '').trim()
  const accountNumber = String(formData.get('account_number') ?? '').trim()
  const cryptoNetwork = String(formData.get('crypto_network') ?? '').trim()
  const cryptoAddress = String(formData.get('crypto_address') ?? '').trim()

  await updateSetting(
    'payment_details',
    {
      bank_name: bankName,
      account_name: accountName,
      account_number: accountNumber,
      crypto_network: cryptoNetwork,
      crypto_address: cryptoAddress,
    },
    'Updated top-up payment details',
  )
}

export async function saveAlertThresholdsAction(formData: FormData) {
  const failedLoginCount = Math.max(1, Math.floor(Number(formData.get('failed_login_count')) || 5))
  const failedLoginMinutes = Math.max(1, Math.floor(Number(formData.get('failed_login_minutes')) || 10))
  const stuckDays = Math.max(1, Math.floor(Number(formData.get('stuck_days')) || 3))
  const locationDays = Math.max(1, Math.floor(Number(formData.get('location_days')) || 3))

  await updateSetting(
    'alert_thresholds',
    {
      failed_login_count: failedLoginCount,
      failed_login_minutes: failedLoginMinutes,
      stuck_days: stuckDays,
      location_days: locationDays,
    },
    'Updated alert threshold rules',
  )
}
