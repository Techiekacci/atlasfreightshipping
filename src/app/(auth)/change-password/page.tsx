import { redirect } from 'next/navigation'
import { getActiveAccount } from '../../../lib/auth/account'
import { changePassword } from '../actions'
import { AccountForm } from '../account-form'
import styles from '../form.module.css'

export default async function ChangePasswordPage() {
  const account = await getActiveAccount(false, '/change-password')
  if (!account) redirect('/login')
  if (!account.must_change_password) redirect(account.role === 'user' ? '/dashboard' : '/account')

  return (
    <main className={styles.screen}>
      <h1>Change your password</h1>
      <p>Choose a new password to finish setting up your account.</p>
      <AccountForm action={changePassword} submit="Change password">
        <label className={styles.wide}>Current password<input name="currentPassword" type="password" autoComplete="current-password" required /></label>
        <label className={styles.wide}>New password<input name="password" type="password" autoComplete="new-password" minLength={8} required /></label>
        <label className={styles.wide}>Confirm new password<input name="confirmPassword" type="password" autoComplete="new-password" minLength={8} required /></label>
      </AccountForm>
    </main>
  )
}
