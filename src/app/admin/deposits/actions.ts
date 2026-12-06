'use server'

import { revalidatePath } from 'next/cache'
import { requireSuperAdmin } from '../../../lib/auth/account'
import { verifyAdminPassword } from '../../../lib/auth/admin-credit'
import { field, type FormState } from '../../../lib/auth/fields'
import { moneyPattern, receiptIdPattern } from '../../../lib/receipts/fields'
import { createSupabaseServiceClient } from '../../../lib/supabase/server'

export async function creditAccount(_state: FormState, form: FormData): Promise<FormState> {
  const admin = await requireSuperAdmin(true)
  const recipient = field(form, 'recipient')
  const request = field(form, 'request')
  const amount = field(form, 'amount').trim()
  const reason = field(form, 'reason').trim()
  if (!receiptIdPattern.test(recipient) || !receiptIdPattern.test(request) ||
    !moneyPattern.test(amount) || Number(amount) <= 0 || !reason || reason.length > 500) {
    return { error: 'Enter a valid amount and a reason of up to 500 characters.' }
  }
  if (Number(amount) >= 100_000 && !await verifyAdminPassword(admin.id, admin.email, field(form, 'adminPassword'))) {
    return { error: 'Re-enter your admin password to confirm a deposit of ₦100,000 or more.' }
  }

  const { data, error } = await createSupabaseServiceClient().rpc('credit_atlas_account', {
    admin_id: admin.id, recipient_id: recipient, request_id: request, credit_amount: amount, credit_reason: reason,
  })
  if (error) return { error: 'The deposit could not be confirmed. Retry this form to avoid crediting twice.' }
  if (data === 'limit') return { error: 'This deposit would exceed the account balance limit.' }
  if (data !== 'credited') return { error: 'This deposit is unavailable. Find the account again and review its balance.' }

  revalidatePath('/dashboard')
  revalidatePath('/admin/overview')
  revalidatePath('/admin/transactions')
  return { success: true }
}
