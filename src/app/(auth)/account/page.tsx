import Link from 'next/link'
import type { Metadata } from 'next'
import { PendingSubmit } from '../../pending-submit'
import { requireAccount } from '../../../lib/auth/account'
import { logout } from '../actions'
import styles from '../form.module.css'

export const metadata: Metadata = { robots: { index: false } }

const naira = new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN' })

export default async function AccountPage() {
  const account = await requireAccount()
  return (
    <main className={styles.screen}>
      <h1>Your account</h1>
      <div className={styles.card}>
        <p>{account.name}</p>
        <p>Balance: <strong>{naira.format(account.balance)}</strong></p>
      </div>
      {(account.role === 'user' || account.role === 'super_admin') && <p><Link href="/receipts/new">New receipt</Link></p>}
      <p><Link href="/dashboard">Dashboard</Link></p>
      {account.role === 'super_admin' && <p><Link href="/admin/create-account">Create account</Link></p>}
      <form action={logout}><PendingSubmit className={styles.button} pendingLabel="Signing out…">Log out</PendingSubmit></form>
    </main>
  )
}
