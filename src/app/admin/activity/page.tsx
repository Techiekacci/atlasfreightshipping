import type { Metadata } from 'next'
import { AdminNavigation } from '../admin-navigation'
import Link from 'next/link'
import { requireAdminOrSupport } from '../../../lib/auth/account'
import { AlertsNavLink } from '../alerts/nav-link'
import shell from '../overview/overview.module.css'
import { loadActivityData } from './data'
import { ActivityFeed } from './activity-feed'
import styles from './activity.module.css'

export const metadata: Metadata = { title: 'Admin Live Activity', robots: { index: false, follow: false } }

export default async function ActivityPage() {
  const account = await requireAdminOrSupport()
  const { events, rightNow } = await loadActivityData()

  return (
    <div className={shell.shell}>
      <AdminNavigation>
        <Link href={account.role === 'super_admin' ? '/admin/overview' : '/admin/activity'} className={shell.brand}>Atlas<b>Freight</b>Shipping</Link>
        <nav aria-label="Admin navigation">
          {account.role === 'super_admin' && <Link href="/admin/overview">Overview</Link>}
          <Link href="/admin/activity" aria-current="page" className={shell.selected}>Live activity</Link>
          <AlertsNavLink />
          <Link href="/admin/users">Users</Link>
          <Link href="/admin/shipments">Shipments</Link>
          <Link href="/admin/receipts">Receipts</Link>
          <Link href="/admin/transactions">Transactions</Link>
          <Link href="/admin/signup-requests">Signup requests</Link>
          {account.role === 'super_admin' && <>
            <Link href="/admin/pricing">Pricing &amp; rules</Link>
            <Link href="/admin/create-account">Create account</Link>
            <Link href="/admin/deposits">Make a deposit</Link>
          </>}
        </nav>
      </AdminNavigation>

      <main className={shell.main}>
        <header className={shell.header}>
          <div>
            <h1>Live activity</h1>
            <p className={styles.subtitle}>Recent logins, receipts, shipment updates, and admin actions.</p>
          </div>
        </header>

        <section className={styles.metrics} aria-label="Right now">
          <div className={styles.metricCard}>
            <span className={styles.metricLabel}>Users online (15m)</span>
            <strong className={styles.metricValue}>{rightNow.usersOnline}</strong>
          </div>
          <div className={styles.metricCard}>
            <span className={styles.metricLabel}>Receipts today</span>
            <strong className={styles.metricValue}>{rightNow.receiptsToday}</strong>
          </div>
          <div className={styles.metricCard}>
            <span className={styles.metricLabel}>Updates last hour</span>
            <strong className={styles.metricValue}>{rightNow.updatesLastHour}</strong>
          </div>
          <div className={styles.metricCard}>
            <span className={styles.metricLabel}>Pending top-ups</span>
            <strong className={styles.metricValue}>{rightNow.pendingTopups}</strong>
          </div>
        </section>

        <ActivityFeed initialEvents={events} />
      </main>
    </div>
  )
}
