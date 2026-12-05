import type { Metadata } from 'next'
import Link from 'next/link'
import { AccountForm } from '../../(auth)/account-form'
import styles from '../../(auth)/form.module.css'
import { adminLogin } from './actions'

export const metadata: Metadata = { robots: { index: false, follow: false } }

export default function AdminAccessPage() {
  return (
    <main className={styles.accessPage} aria-labelledby="admin-sign-in">
      <div className={styles.accessPanel}>
        <header className={styles.accessHeader}>
          <div>
            <h1 id="admin-sign-in">Admin sign in</h1>
            <p>Enter your admin email and password.</p>
          </div>
          <Link href="/" className={styles.accessClose} aria-label="Back to home">×</Link>
        </header>
        <AccountForm action={adminLogin} submit="Sign in">
          <label className={styles.wide}>Email<input name="email" type="email" autoComplete="username" required /></label>
          <label className={styles.wide}>Password<input name="password" type="password" autoComplete="current-password" required /></label>
        </AccountForm>
      </div>
    </main>
  )
}
