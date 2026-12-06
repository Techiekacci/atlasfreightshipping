import type { Metadata } from 'next'
import { AdminNavigation } from '../admin-navigation'
import Link from 'next/link'
import { AlertsNavLink } from '../alerts/nav-link'
import type { ReactNode } from 'react'
import styles from '../overview/overview.module.css'

export const metadata: Metadata = { title: 'Admin Transactions', robots: { index: false, follow: false } }

export default function TransactionsLayout({ children }: { children: ReactNode }) {
  return (
    <div className={styles.shell}>
      <AdminNavigation>
        <Link href="/admin/overview" className={styles.brand}>Atlas<b>Freight</b>Shipping</Link>
        <nav aria-label="Admin navigation">
          <Link href="/admin/overview">Overview</Link>
          <Link href="/admin/activity">Live activity</Link>
          <Link href="/admin/users">Users</Link>
          <Link href="/admin/shipments">Shipments</Link>
          <AlertsNavLink />
          <Link href="/admin/receipts">Receipts</Link>
          <Link href="/admin/transactions" aria-current="page" className={styles.selected}>Transactions</Link>
          <Link href="/admin/signup-requests">Signup requests</Link>
          <Link href="/admin/pricing">Pricing &amp; rules</Link>
          <Link href="/admin/create-account">Create account</Link>
          <Link href="/admin/deposits">Make a deposit</Link>
        </nav>
      </AdminNavigation>
      <main className={styles.main}>{children}</main>
    </div>
  )
}
