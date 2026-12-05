'use server'

import { redirect } from 'next/navigation'
import { getActiveAccount } from '../../lib/auth/account'
import { emailField, field, validEmail, validNewPassword, type FormState } from '../../lib/auth/fields'
import { allowAuthAttempt, recordLoginActivity } from '../../lib/auth/security'
import { signIn } from '../../lib/auth/sign-in'
import { createSupabaseServiceClient } from '../../lib/supabase/server'
import { createSupabaseSessionClient } from '../../lib/supabase/session'

export async function login(_state: FormState, form: FormData): Promise<FormState> {
  return signIn(form, false)
}

export async function changePassword(_state: FormState, form: FormData): Promise<FormState> {
  const account = await getActiveAccount(true)
  if (!account) redirect('/login')
  if (!account.must_change_password) redirect(account.role === 'user' ? '/dashboard' : '/account')

  const current = field(form, 'currentPassword')
  const password = field(form, 'password')
  if (!current || current.length > 1024) return { error: 'Enter your current password.' }
  if (!validNewPassword(password)) return { error: 'Use at least 8 characters and at most 72 bytes.' }
  if (password !== field(form, 'confirmPassword')) return { error: 'The new passwords must match.' }
  if (current === password) return { error: 'Choose a different password.' }

  const client = await createSupabaseSessionClient(true)
  const { data, error } = await client.auth.signInWithPassword({ email: account.email, password: current })
  if (error || data.user.id !== account.id) return { error: 'The current password could not be verified.' }

  const { error: updateError } = await client.auth.updateUser({ password })
  if (updateError) return { error: 'The password could not be changed. Try a different password.' }

  const { error: profileError } = await createSupabaseServiceClient()
    .from('users')
    .update({ must_change_password: false })
    .eq('id', account.id)
  if (profileError) {
    return { error: 'Your password changed, but account activation must be retried. Use the new password as your current password.' }
  }

  if (account.role === 'super_admin') redirect('/admin/access/verify')
  await recordLoginActivity('login', account.email, account.id)
  redirect(account.role === 'user' ? '/dashboard' : '/account')
}

export async function submitSignup(_state: FormState, form: FormData): Promise<FormState> {
  const name = field(form, 'name').trim()
  const phone = field(form, 'phone').trim()
  const email = emailField(form)
  const message = field(form, 'message').trim()
  if (!name || name.length > 120 || !phone || phone.length > 32 || !validEmail(email) || message.length > 2000) {
    return { error: 'Check your name, phone, email, and message.' }
  }
  if (!await allowAuthAttempt('signup', email)) return { error: 'Too many signup requests. Try again later.' }

  const { error } = await createSupabaseServiceClient()
    .from('signup_requests')
    .insert({ name, phone, email, message: message || null })
  return error ? { error: 'The request could not be saved. Please try again.' } : { success: true }
}

export async function logout() {
  const account = await getActiveAccount(true)
  const client = await createSupabaseSessionClient(true)
  const { error } = await client.auth.signOut({ scope: 'local' })
  if (!error && account) await recordLoginActivity('logout', account.email, account.id)
  redirect(account?.role === 'super_admin' ? '/admin/access' : '/login')
}
