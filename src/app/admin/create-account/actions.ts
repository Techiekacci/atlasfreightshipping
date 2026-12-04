'use server'

import { requireSuperAdmin } from '../../../lib/auth/account'
import { verifyAdminPassword } from '../../../lib/auth/admin-credit'
import { emailField, field, validEmail, validNewPassword, type FormState } from '../../../lib/auth/fields'
import { createSupabaseServiceClient } from '../../../lib/supabase/server'

export async function createAccount(_state: FormState, form: FormData): Promise<FormState> {
  const administrator = await requireSuperAdmin(true)
  const name = field(form, 'name').trim()
  const email = emailField(form)
  const password = field(form, 'password')
  const balance = field(form, 'balance').trim()
  const creditNote = field(form, 'creditNote').trim()

  if (!name || name.length > 120 || !validEmail(email) || !validNewPassword(password)) {
    return { error: 'Enter a valid name, email, and temporary password of at least 8 characters and at most 72 bytes.' }
  }
  if (!/^\d{1,12}(\.\d{1,2})?$/.test(balance)) {
    return { error: 'Enter a starting balance of zero or more, with up to two decimal places.' }
  }
  if (!creditNote || creditNote.length > 500) {
    return { error: 'Enter a credit note of up to 500 characters.' }
  }
  if (Number(balance) > 0 && field(form, 'confirmedBalance') !== balance) {
    return { error: 'Confirm the starting balance before submitting.' }
  }
  if (Number(balance) >= 100_000 && !await verifyAdminPassword(administrator.id, administrator.email, field(form, 'adminPassword'))) {
    return { error: 'Re-enter your admin password to confirm a starting balance of ₦100,000 or more.' }
  }

  const client = createSupabaseServiceClient()
  const { data, error } = await client.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    app_metadata: {
      atlas_provisioning: { actor_id: administrator.id, name, starting_balance: balance, credit_note: creditNote },
    },
  })

  if (error || !data.user) {
    return { error: 'The account could not be created. Check whether the email is already in use.' }
  }

  const { data: profile, error: profileError } = await client
    .from('users')
    .select('id')
    .eq('id', data.user.id)
    .maybeSingle()

  if (profileError || !profile) {
    return { error: 'Supabase created the sign-in, but the account could not be verified. Contact support before trying again.' }
  }

  return { success: true }
}
