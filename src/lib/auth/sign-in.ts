import 'server-only'
import { redirect } from 'next/navigation'
import { getActiveAccount } from './account'
import { emailField, field, validEmail, type FormState } from './fields'
import { allowAuthAttempt, recordLoginActivity } from './security'
import { createSupabaseSessionClient } from '../supabase/session'

export async function signIn(form: FormData, adminPortal: boolean): Promise<FormState> {
  const email = emailField(form)
  const password = field(form, 'password')
  const invalid = { error: 'The email or password is incorrect, or the account is unavailable.' }
  if (!validEmail(email) || !password || password.length > 1024) return invalid
  if (!await allowAuthAttempt('login', email)) return { error: 'Too many sign-in attempts. Try again later.' }

  const client = await createSupabaseSessionClient(true)
  const { error } = await client.auth.signInWithPassword({ email, password })
  if (error) {
    await recordLoginActivity('failed_login', email)
    return invalid
  }

  const account = await getActiveAccount(true)
  if (!account || (account.role === 'super_admin') !== adminPortal) {
    await client.auth.signOut({ scope: 'local' })
    await recordLoginActivity('failed_login', email, account?.id)
    return invalid
  }

  if (account.must_change_password) redirect('/change-password')
  if (adminPortal) redirect('/admin/access/verify')
  await recordLoginActivity('login', account.email, account.id)
  redirect('/account')
}
