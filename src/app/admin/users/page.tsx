import Form from 'next/form'
import Link from 'next/link'
import { requireSuperAdmin } from '../../../lib/auth/account'
import { naira } from '../../../lib/receipts/fields'
import shell from '../overview/overview.module.css'
import { getUsers, pageSize, roleLabels, statusLabels } from './data'
import styles from './users.module.css'

export default async function UsersPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireSuperAdmin()
  const params = await searchParams
  const q = typeof params.q === 'string' ? params.q.trim().slice(0, 120) : ''
  const status = params.status === 'active' || params.status === 'inactive' ? params.status : ''
  const page = typeof params.page === 'string' && /^\d{1,6}$/.test(params.page) ? Math.max(1, Number(params.page)) : 1
  const { users, count } = await getUsers(q, status, page)
  const pageUrl = (next: number) => `/admin/users?${new URLSearchParams({ q, status, page: String(next) })}`

  return (
    <>
      <header className={shell.toolbar}><strong>Admin</strong><Link className={shell.primary} href="/admin/create-account">Create account</Link></header>
      <h1>Users</h1>
      <p>Open a profile to view account details and activity.</p>
      <Form className={`${shell.search} ${styles.filters}`} action="/admin/users">
        <label>Search users<input type="search" name="q" placeholder="Search by name or email" defaultValue={q} maxLength={120} /></label>
        <label>Status<select name="status" defaultValue={status}><option value="">All statuses</option><option value="active">Active</option><option value="inactive">Disabled</option></select></label>
        <button>Filter</button>
      </Form>
      <section className={shell.card} aria-label="User results">
        {!users.length && <p>No users match these filters.</p>}
        <ul className={styles.list}>
          {users.map(user => (
            <li key={user.id}>
              <Link href={`/admin/users/${user.id}`} className={styles.user}>
                <span aria-hidden="true" className={styles.avatar}>{user.name.slice(0, 1).toUpperCase()}</span>
                <span><b>{user.name}</b><small>{user.email}</small></span>
                <b>{naira.format(user.balance)}</b>
                <span>{roleLabels[user.role] ?? user.role}</span>
                <span className={user.status === 'active' ? styles.active : styles.inactive}>{statusLabels[user.status] ?? user.status}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      {(page > 1 || page * pageSize < count) && <nav className={styles.pagination} aria-label="User results pages">
        {page > 1 && <Link href={pageUrl(page - 1)}>Previous</Link>}
        {page * pageSize < count && <Link href={pageUrl(page + 1)}>Next</Link>}
      </nav>}
    </>
  )
}
