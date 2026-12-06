import Form from 'next/form'
import type { Metadata } from 'next'
import { AdminNavigation } from '../admin-navigation'
import Link from 'next/link'
import { AlertsNavLink } from '../alerts/nav-link'
import { requireAdminOrSupport } from '../../../lib/auth/account'
import { shipmentDate } from '../../../lib/shipments/stages'
import shell from '../overview/overview.module.css'
import controls from '../users/users.module.css'
import { labels, listSignupRequests, pageSize, type RequestFilter } from './data'
import styles from './requests.module.css'

export const metadata: Metadata = { title: 'Admin Signup Requests', robots: { index: false, follow: false } }

export default async function SignupRequestsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const account = await requireAdminOrSupport()
  const params = await searchParams
  const q = typeof params.q === 'string' ? params.q.trim().slice(0, 120) : ''
  const status = typeof params.status === 'string' && Object.hasOwn(labels, params.status) ? params.status as RequestFilter : 'pending'
  const page = typeof params.page === 'string' && /^\d{1,6}$/.test(params.page) ? Math.max(1, Number(params.page)) : 1
  const { requests, count } = await listSignupRequests(q, status, page)
  const href = (nextStatus: RequestFilter, nextPage = 1) => `/admin/signup-requests?${new URLSearchParams({ q, status: nextStatus, page: String(nextPage) })}`

  return (
    <div className={shell.shell}>
      <AdminNavigation>
        <Link href={account.role === 'super_admin' ? '/admin/overview' : '/admin/activity'} className={shell.brand}>Atlas<b>Freight</b>Shipping</Link>
        <nav aria-label="Admin navigation">
          {account.role === 'super_admin' && <Link href="/admin/overview">Overview</Link>}
          <Link href="/admin/activity">Live activity</Link>
          <Link href="/admin/users">Users</Link>
          <Link href="/admin/shipments">Shipments</Link>
          <AlertsNavLink />
          <Link href="/admin/receipts">Receipts</Link>
          <Link href="/admin/transactions">Transactions</Link>
          <Link href="/admin/signup-requests" aria-current="page" className={shell.selected}>Signup requests</Link>
          {account.role === 'super_admin' && <>
            <Link href="/admin/pricing">Pricing &amp; rules</Link>
            <Link href="/admin/create-account">Create account</Link>
          </>}
        </nav>
      </AdminNavigation>
      <main className={shell.main}>
        <header className={shell.toolbar}><strong>Admin</strong></header>
        <h1>Signup requests</h1>
        <p>Review requests from people who asked for an account.</p>
        <nav className={controls.tabs} aria-label="Request status">
          {(Object.keys(labels) as RequestFilter[]).map(item => (
            <Link key={item} href={href(item)} aria-current={status === item ? 'page' : undefined}>{labels[item]}</Link>
          ))}
        </nav>
        <Form action="/admin/signup-requests" className={`${shell.search} ${controls.filters}`}>
          <input type="hidden" name="status" value={status} />
          <label>Search requests<input type="search" name="q" placeholder="Search by name, email, or phone" maxLength={120} defaultValue={q} /></label>
          <button>Search</button>
        </Form>
        <section className={shell.card} aria-label="Signup requests">
          {!requests.length && <p>No signup requests match these filters.</p>}
          <ul className={controls.list}>
            {requests.map(request => {
              const label = request.status === 'new' ? labels.pending : Object.hasOwn(labels, request.status) ? labels[request.status as RequestFilter] : request.status
              return (
                <li key={request.id} className={styles.request}>
                  <span className={controls.avatar} aria-hidden="true">{request.name.slice(0, 1).toUpperCase()}</span>
                  <div><b>{request.name}</b><small>{request.email}</small>{request.message && <p>{request.message}</p>}</div>
                  <span>{request.phone}</span>
                  <span className={request.status === 'created' ? controls.active : controls.inactive}>{label}</span>
                  <time dateTime={request.created_at}>{shipmentDate(request.created_at)}</time>
                </li>
              )
            })}
          </ul>
        </section>
        {(page > 1 || page * pageSize < count) && <nav className={controls.pagination} aria-label="Signup request pages">
          {page > 1 && <Link href={href(status, page - 1)}>Previous</Link>}
          {page * pageSize < count && <Link href={href(status, page + 1)}>Next</Link>}
        </nav>}
      </main>
    </div>
  )
}
