import Form from 'next/form'
import type { Metadata } from 'next'
import { AdminNavigation } from '../admin-navigation'
import Link from 'next/link'
import { AlertsNavLink } from '../alerts/nav-link'
import { requireSuperAdmin } from '../../../lib/auth/account'
import { naira } from '../../../lib/receipts/fields'
import { shipmentDate, stageLabels, isStage } from '../../../lib/shipments/stages'
import { getOverview, searchOverview } from './data'
import styles from './overview.module.css'

export const metadata: Metadata = { title: 'Admin Overview', robots: { index: false, follow: false } }

const monthLabel = new Intl.DateTimeFormat('en-NG', { month: 'short', timeZone: 'Africa/Lagos' })
const monthYear = new Intl.DateTimeFormat('en-NG', { month: 'short', year: 'numeric', timeZone: 'Africa/Lagos' })
const movementLabels: Record<string, string> = {
  topup: 'Top-up',
  shipment_fee: 'Shipment fee',
  admin_credit: 'Admin credit',
  admin_debit: 'Admin debit',
  refund: 'Refund',
}

export default async function AdminOverview({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const admin = await requireSuperAdmin(false, '/admin/overview')
  const { q } = await searchParams
  const term = typeof q === 'string' ? q.trim().slice(0, 254) : ''
  const [overview, found] = await Promise.all([getOverview(), term ? searchOverview(term) : null])
  const months = overview.months
  const current = months[months.length - 1]
  const maximum = Math.max(1, ...months.flatMap(month => [month.topups, month.fees]))
  const largestCount = Math.max(1, ...overview.counts.map(item => item.count))
  const createAccountIcon = (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <path d="M12 5v14M5 12h14" />
    </svg>
  )

  return (
    <div className={styles.shell}>
      <AdminNavigation mobileAction={
        <Link className={styles.menuButton} href="/admin/create-account" aria-label="Create account">{createAccountIcon}</Link>
      }>
        <Link href="/admin/overview" className={styles.brand}>Atlas<b>Freight</b>Shipping</Link>
        <nav aria-label="Admin navigation">
          <Link href="/admin/overview" aria-current="page" className={styles.selected}>Overview</Link>
          <Link href="/admin/activity">Live activity</Link>
          <Link href="/admin/users">Users</Link>
          <AlertsNavLink />
          <Link href="/admin/shipments">Shipments</Link>
          <Link href="/admin/receipts">Receipts</Link>
          <Link href="/admin/transactions">Transactions</Link>
          <Link href="/admin/signup-requests">Signup requests</Link>
          <Link href="/admin/pricing">Pricing &amp; rules</Link>
          <Link href="/admin/create-account">Create account</Link>
          <Link href="/admin/deposits">Make a deposit</Link>
        </nav>
        <div className={styles.admin}><strong>{admin.name}</strong><small>Super admin</small></div>
      </AdminNavigation>
      <main className={styles.main}>
        <header className={`${styles.toolbar} ${styles.overviewToolbar}`}>
          <Form action="/admin/overview" className={styles.search} role="search" aria-label="Search admin dashboard">
            <input name="q" type="search" defaultValue={term} maxLength={254}
              aria-label="Search tracking number, email or receipt" placeholder="Search tracking number, email or receipt" />
            <button type="submit" aria-label="Search">
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 4 4" />
              </svg>
            </button>
          </Form>
          <Link className={styles.createAccount} href="/admin/create-account">
            <span>Create account</span><span>{createAccountIcon}</span>
          </Link>
        </header>
        {term && (
          <section className={styles.card} aria-label="Search result">
            <div className={styles.heading}><h2>Search result</h2><Link href="/admin/overview">Clear search</Link></div>
            {!found && <p>No match found.</p>}
            {found?.kind === 'shipment' && <p><Link href={`/track/${found.tracking_number}`}>{found.tracking_number}</Link> · {isStage(found.status) ? stageLabels[found.status] : found.status}</p>}
            {found?.kind === 'receipt' && <p>{found.number} · {shipmentDate(found.created_at)}</p>}
            {found?.kind === 'account' && <p>{found.name} · {found.email} · {found.status}</p>}
          </section>
        )}
        <div className={styles.heading}>
          <div><h1>Admin dashboard</h1><p>Accounts, balances and shipments in one view.</p></div>
          <span className={styles.period}>{monthYear.format(months[0].start)} – {monthYear.format(current.start)}</span>
        </div>
        <div className={styles.summary}>
          <section className={`${styles.card} ${styles.review}`}>
            <h2>Top-ups awaiting approval</h2><strong className={styles.total}>{overview.pending}</strong>
          </section>
          <section className={styles.card}>
            <h2>Total balances held</h2><strong className={styles.total}>{naira.format(overview.balance)}</strong>
          </section>
          <section className={styles.card}>
            <h2>Shipment fees collected</h2><strong className={styles.total}>{naira.format(current.fees / 100)}</strong><small>This month</small>
          </section>
        </div>
        <div className={styles.details}>
          <section className={styles.card}>
            <h2>Recent balance activity</h2>
            {!overview.recent.length && <p>No balance activity yet.</p>}
            <ul className={styles.movements}>
              {overview.recent.map(entry => (
                <li key={entry.id}>
                  <div><b>{movementLabels[entry.type] ?? entry.type}</b>{entry.note && <small>{entry.note}</small>}</div>
                  <div><b>{naira.format(Number(entry.amount))}</b><small>{shipmentDate(entry.created_at)}</small></div>
                </li>
              ))}
            </ul>
          </section>
          <section className={styles.card}>
            <h2>Top-ups and shipment fees</h2>
            <div className={styles.legend}><span>Top-ups</span><span>Shipment fees</span></div>
            <ul className={styles.chart}>
              {months.map(month => {
                const label = monthLabel.format(month.start)
                const amounts = `${label}: top-ups ${naira.format(month.topups / 100)}, fees ${naira.format(month.fees / 100)}`
                return (
                  <li key={month.start.toISOString()} title={amounts}>
                    <span className={styles.srOnly}>{amounts}</span>
                    <div className={styles.bars} aria-hidden="true">
                      <span style={{ height: `${month.topups / maximum * 100}%` }} />
                      <span style={{ height: `${month.fees / maximum * 100}%` }} />
                    </div>
                    <small aria-hidden="true">{label}</small>
                  </li>
                )
              })}
            </ul>
          </section>
          <section className={styles.card}>
            <h2>Shipments by status</h2>
            <ul className={styles.statuses}>
              {overview.counts.map(item => (
                <li key={item.stage}>
                  <div className={styles.heading}><span>{stageLabels[item.stage]}</span><b>{item.count}</b></div>
                  <div className={styles.track} aria-hidden="true"><span className={styles[item.stage]} style={{ width: `${item.count / largestCount * 100}%` }} /></div>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </main>
    </div>
  )
}
