import type { Metadata } from 'next'
import { requireSuperAdmin } from '../../../lib/auth/account'
import { AccountForm } from '../../(auth)/account-form'
import styles from '../../(auth)/form.module.css'
import { createAccount } from './actions'
import { CreditConfirmation } from './credit-confirmation'

export const metadata: Metadata = { robots: { index: false } }

export default async function CreateAccountPage() {
  await requireSuperAdmin()
  return (
    <main className={styles.screen}>
      <h1>Create account</h1>
      <p>Set the user’s login details and starting balance.</p>
      <CreditConfirmation>
        <AccountForm action={createAccount} submit="Create account" buttonOutside
        help="The user must change the password on first login."
        confirmation={{
          title: 'Account created',
          message: 'The user can now log in with the email and temporary password you set.',
          dismiss: 'Done',
        }}>
        <label>Full name<input name="name" maxLength={120} required /></label>
        <label>Email<input name="email" type="email" maxLength={254} required /></label>
        <label>Temporary password<input name="password" type="password" autoComplete="new-password" minLength={8} required /></label>
        <label>Starting balance (₦)<input name="balance" type="number" defaultValue="0" min="0" max="999999999999.99" step="0.01" required /></label>
        <label className={styles.wide}>Credit note<textarea name="creditNote" rows={2} maxLength={500} required /></label>
        <label className={styles.wide}>Your admin password for balances of ₦100,000 or more
          <input name="adminPassword" type="password" autoComplete="current-password" />
        </label>
        <input type="hidden" name="confirmedBalance" />
        </AccountForm>
      </CreditConfirmation>
    </main>
  )
}
