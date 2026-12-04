import Link from 'next/link'
import { login } from '../actions'
import { AccountForm } from '../account-form'
import styles from '../form.module.css'

export default function LoginPage() {
  return (
    <main className={styles.screen}>
      <h1>Log in</h1>
      <AccountForm action={login} submit="Log in">
        <label className={styles.wide}>Email<input name="email" type="email" autoComplete="username" required /></label>
        <label className={styles.wide}>Password<input name="password" type="password" autoComplete="current-password" required /></label>
      </AccountForm>
      <p><Link href="/signup">Request an account</Link></p>
    </main>
  )
}
