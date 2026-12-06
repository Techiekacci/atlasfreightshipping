import type { Metadata } from 'next'
import Link from 'next/link'
import { requireSuperAdmin } from '../../../lib/auth/account'
import { AccountForm } from '../../(auth)/account-form'
import styles from '../../receipts/receipt.module.css'
import { createAccount } from './actions'
import { CreditConfirmation } from './credit-confirmation'

export const metadata: Metadata = { robots: { index: false } }

export default async function CreateAccountPage() {
  await requireSuperAdmin()
  return (
    <main className={styles.screen}>
      <header className={styles.receiptHeader}>
        <h1>Create account</h1>
        <Link href="/admin/overview" className={styles.receiptClose} aria-label="Cancel and return to admin dashboard">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="m6 6 12 12M18 6 6 18" />
          </svg>
        </Link>
        <p>Set the user’s login details and starting balance.</p>
      </header>
      <CreditConfirmation>
        <AccountForm action={createAccount} submit="Create account" layout="receipt" confirmation={{
          title: 'Account created',
          message: 'The user can now log in with the email and password you set.',
          dismiss: 'Done',
        }}>
          <section className={styles.card} aria-labelledby="account-details">
            <h2 id="account-details">Account details</h2>
            <div className={styles.grid}>
              <label>Full name<input name="name" maxLength={120} required /></label>
              <label>Email<input name="email" type="email" maxLength={254} required /></label>
              <label className={styles.wide}>Password
                <input name="password" type="password" autoComplete="new-password" minLength={8} required />
                <span className={styles.hint}>The user signs in with the email and password you set.</span>
              </label>
            </div>
          </section>
          <section className={styles.card} aria-labelledby="starting-balance">
            <h2 id="starting-balance">Starting balance</h2>
            <div className={styles.grid}>
              <label>Starting balance (₦)<input name="balance" type="number" defaultValue="0" min="0" max="999999999999.99" step="0.01" required /></label>
              <label className={styles.wide}>Credit note<textarea name="creditNote" rows={2} maxLength={500} required /></label>
              <label className={styles.wide}>Your admin password for balances of ₦100,000 or more
                <input name="adminPassword" type="password" autoComplete="current-password" />
              </label>
            </div>
          </section>
          <input type="hidden" name="confirmedBalance" />
        </AccountForm>
      </CreditConfirmation>
    </main>
  )
}
