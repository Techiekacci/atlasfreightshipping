import Form from 'next/form'
import type { Metadata } from 'next'
import { AdminNavigation } from '../admin-navigation'
import Link from 'next/link'
import { requireSuperAdmin } from '../../../lib/auth/account'
import { shipmentDate } from '../../../lib/shipments/stages'
import shell from '../overview/overview.module.css'
import controls from '../users/users.module.css'
import { categories, listAlerts, pageSize, titles, type AlertStatus, type Category } from './data'
import { ResolveButton } from './resolve-button'
import styles from './alerts.module.css'

export const metadata: Metadata = { title: 'Admin Alerts', robots: { index: false, follow: false } }

const categoryLabels: Record<Category, string> = { security: 'Security', shipments: 'Shipments', balances: 'Balances' }

export default async function AlertsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireSuperAdmin()
  const params = await searchParams
  const category = typeof params.category === 'string' && Object.hasOwn(categories, params.category) ? params.category as Category : null
  const status: AlertStatus = params.status === 'resolved' || params.status === 'all' ? params.status : 'open'
  const page = typeof params.page === 'string' && /^\d{1,6}$/.test(params.page) ? Math.max(1, Number(params.page)) : 1
  const result = await listAlerts(category, status, page)
  const href = (next: number) => `/admin/alerts?${new URLSearchParams({ category: category ?? '', status, page: String(next) })}`

  return (
    <div className={shell.shell}>
      <AdminNavigation>
        <Link href="/admin/overview" className={shell.brand}>Atlas<b>Freight</b>Shipping</Link>
        <nav aria-label="Admin navigation">
          <Link href="/admin/overview">Overview</Link>
          <Link href="/admin/activity">Live activity</Link>
          <Link href="/admin/alerts" aria-current="page" className={shell.selected}>Alerts <span className={styles.badge}>{result.open}</span></Link>
          <Link href="/admin/users">Users</Link>
          <Link href="/admin/shipments">Shipments</Link>
          <Link href="/admin/receipts">Receipts</Link>
          <Link href="/admin/transactions">Transactions</Link>
          <Link href="/admin/signup-requests">Signup requests</Link>
          <Link href="/admin/pricing">Pricing &amp; rules</Link>
          <Link href="/admin/create-account">Create account</Link>
        </nav>
      </AdminNavigation>
      <main className={shell.main}>
        <header className={shell.toolbar}><strong>Admin</strong></header>
        <h1>Alerts</h1>
        <p>Things that need your attention, most urgent first.</p>
        <div className={shell.summary}>
          <div className={shell.card}><h2>Open alerts</h2><b className={shell.total}>{result.open}</b></div>
          <div className={shell.card}><h2>High priority</h2><b className={shell.total}>{result.high}</b></div>
          <div className={shell.card}><h2>Resolved this week</h2><b className={shell.total}>{result.resolved}</b></div>
        </div>
        <Form action="/admin/alerts" className={`${shell.search} ${controls.filters}`}>
          <label>Category<select name="category" defaultValue={category ?? ''}>
            <option value="">All categories</option>
            {Object.entries(categoryLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
          </select></label>
          <label>Status<select name="status" defaultValue={status}><option value="open">Open</option><option value="resolved">Resolved</option><option value="all">All statuses</option></select></label>
          <button>Filter</button>
        </Form>
        <section className={shell.card} aria-label="Alerts list">
          {!result.alerts.length && <p>No alerts match these filters.</p>}
          <ul className={controls.list}>{result.alerts.map(alert => {
            const target = alert.target_type === 'user' ? 'users' : alert.target_type === 'shipment' ? 'shipments' : null
            return (
              <li key={alert.id} className={styles.alert}>
                <div>
                  <h2>{titles[alert.type] ?? alert.type} <span className={`${styles.severity} ${styles[alert.severity]}`}>{alert.severity}</span></h2>
                  <p>{alert.message}</p>
                  <small>{shipmentDate(alert.created_at, true)}{alert.resolved_at && ` · Resolved ${shipmentDate(alert.resolved_at, true)}`}</small>
                </div>
                <div className={styles.actions}>
                  {target && <Link className={styles.button} href={`/admin/${target}/${encodeURIComponent(alert.target_id)}`}>{target === 'users' ? 'View user' : 'View shipment'}</Link>}
                  {alert.status === 'open' && <ResolveButton id={alert.id} />}
                </div>
              </li>
            )
          })}</ul>
        </section>
        {(page > 1 || page * pageSize < result.total) && <nav className={controls.pagination} aria-label="Alert result pages">
          {page > 1 && <Link href={href(page - 1)}>Previous</Link>}
          {page * pageSize < result.total && <Link href={href(page + 1)}>Next</Link>}
        </nav>}
      </main>
    </div>
  )
}
