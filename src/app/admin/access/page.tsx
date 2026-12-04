import type { Metadata } from 'next'
import { AccountForm } from '../../(auth)/account-form'
import styles from '../../(auth)/form.module.css'
import { adminLogin } from './actions'

export const metadata: Metadata = { robots: { index: false, follow: false } }

export default function AdminAccessPage() {
  return (
    <main className={styles.screen}>
      <h1>Admin sign in</h1>
      <AccountForm action={adminLogin} submit="Sign in">
        <label className={styles.wide}>Email<input name="email" type="email" autoComplete="username" required /></label>
        <label className={styles.wide}>Password<input name="password" type="password" autoComplete="current-password" required /></label>
      </AccountForm>
    </main>
  )
}
