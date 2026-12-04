'use server'

import { redirect, notFound } from 'next/navigation'
import { getActiveAccount, hasAdminMfa } from '../../../lib/auth/account'
import { field, type FormState } from '../../../lib/auth/fields'
import { allowAuthAttempt, recordLoginActivity } from '../../../lib/auth/security'
import { signIn } from '../../../lib/auth/sign-in'
import { createSupabaseSessionClient } from '../../../lib/supabase/session'

export type EnrollmentState = FormState & { enrollment?: { id: string; qrCode: string; secret: string } }

export async function adminLogin(_state: FormState, form: FormData) {
  return signIn(form, true)
}

async function getMfaAccount() {
  const account = await getActiveAccount(true)
  if (!account) redirect('/admin/access')
  if (account.role !== 'super_admin') notFound()
  if (account.must_change_password) redirect('/change-password')
  if (await hasAdminMfa(true)) redirect('/admin/create-account')
  return account
}

export async function enrollAdminMfa(): Promise<EnrollmentState> {
  const account = await getMfaAccount()
  if (!await allowAuthAttempt('mfa', account.id)) return { error: 'Too many authenticator attempts. Try again later.' }

  const client = await createSupabaseSessionClient(true)
  const factors = await client.auth.mfa.listFactors()
  if (factors.error) return { error: 'The authenticator settings could not be loaded.' }
  if (factors.data.totp.length) return { error: 'Use the code from your existing authenticator.' }

  for (const factor of factors.data.all) {
    if (factor.factor_type === 'totp' && factor.status === 'unverified') {
      const { error } = await client.auth.mfa.unenroll({ factorId: factor.id })
      if (error) return { error: 'The previous setup could not be restarted. Try again later.' }
    }
  }

  const { data, error } = await client.auth.mfa.enroll({ factorType: 'totp', issuer: 'AtlasFreightShipping' })
  if (error) return { error: 'The authenticator could not be set up.' }
  return { enrollment: { id: data.id, qrCode: data.totp.qr_code, secret: data.totp.secret } }
}

export async function verifyAdminMfa(_state: FormState, form: FormData): Promise<FormState> {
  const account = await getMfaAccount()
  const code = field(form, 'code').trim()
  const factorId = field(form, 'factorId')
  if (!/^\d{6}$/.test(code)) return { error: 'Enter the six-digit code from your authenticator.' }
  if (!await allowAuthAttempt('mfa', account.id)) return { error: 'Too many authenticator attempts. Try again later.' }

  const client = await createSupabaseSessionClient(true)
  const factors = await client.auth.mfa.listFactors()
  if (factors.error) return { error: 'The authenticator settings could not be loaded.' }
  const available = factors.data.totp.length ? factors.data.totp : factors.data.all
  if (!available.some(factor => factor.id === factorId && factor.factor_type === 'totp')) {
    return { error: 'This authenticator is unavailable. Refresh the page and try again.' }
  }

  const { error } = await client.auth.mfa.challengeAndVerify({ factorId, code })
  if (error) {
    await recordLoginActivity('failed_login', account.email, account.id)
    return { error: 'The code could not be verified. Try the current code in your authenticator.' }
  }
  await recordLoginActivity('login', account.email, account.id)
  redirect('/admin/create-account')
}
