import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'
import { getActiveAccount, hasAdminMfa } from '../../../../lib/auth/account'
import { createSupabaseSessionClient } from '../../../../lib/supabase/session'
import { logout } from '../../../(auth)/actions'
import styles from '../../../(auth)/form.module.css'
import { VerifyAuthenticator } from './verify-authenticator'

export const metadata: Metadata = { robots: { index: false, follow: false } }

export default async function VerifyPage() {
  const account = await getActiveAccount()
  if (!account) redirect('/admin/access')
  if (account.role !== 'super_admin') notFound()
  if (account.must_change_password) redirect('/change-password')
  if (await hasAdminMfa()) redirect('/admin/create-account')

  const client = await createSupabaseSessionClient()
  const factors = await client.auth.mfa.listFactors()

  return (
    <main className={styles.accessPage} aria-labelledby="admin-verification">
      <div className={styles.accessPanel}>
        <header className={styles.accessHeader}>
          <div>
            <h1 id="admin-verification">Two-factor authentication</h1>
            <p>{factors.data?.totp.length ? 'Enter the six-digit code from your authenticator app.' : 'Verify your admin sign-in with an authenticator app.'}</p>
          </div>
        </header>
        {factors.error ? <p role="alert">Unable to load your authenticators. Try signing in again.</p> : (
          <VerifyAuthenticator factors={factors.data.totp.map(factor => ({ id: factor.id, label: factor.friendly_name }))} />
        )}
        <form action={logout} className={styles.accessSwitch}>
          <button type="submit">Log out</button>
        </form>
      </div>
    </main>
  )
}
