import { submitSignup } from '../actions'
import { AccountForm } from '../account-form'
import styles from '../form.module.css'

export default function SignupPage() {
  return (
    <main className={styles.screen}>
      <h1>Sign up</h1>
      <p>Tell us about yourself and our support team will reach out.</p>
      <AccountForm action={submitSignup} submit="Sign up" confirmation={{
        title: 'Request received',
        message: 'Contact support for further account creation process.',
        dismiss: 'Okay',
      }}>
        <label>Full name<input name="name" autoComplete="name" maxLength={120} required /></label>
        <label>Phone<input name="phone" type="tel" autoComplete="tel" placeholder="+234" maxLength={32} required /></label>
        <label className={styles.wide}>Email<input name="email" type="email" autoComplete="email" maxLength={254} required /></label>
        <label className={styles.wide}>Message (optional)<textarea name="message" rows={2} maxLength={2000} /></label>
      </AccountForm>
    </main>
  )
}
