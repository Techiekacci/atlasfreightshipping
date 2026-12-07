import Link from 'next/link'
import { notFound } from 'next/navigation'
import { requireSuperAdmin } from '../../../../lib/auth/account'
import { naira } from '../../../../lib/receipts/fields'
import { isStage, shipmentDate, stageLabels } from '../../../../lib/shipments/stages'
import shell from '../../overview/overview.module.css'
import { getUserProfile, pageSize, roleLabels, statusLabels } from '../data'
import { emptyUserBalanceAction, toggleUserStatusAction } from '../actions'
import styles from '../users.module.css'

export default async function UserProfilePage({
  params, searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ tab?: string; page?: string }>
}) {
  await requireSuperAdmin()
  const { id } = await params
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) notFound()
  const query = await searchParams
  const tab = query.tab === 'shipments' || query.tab === 'receipts' ? query.tab : 'summary'
  const page = tab !== 'summary' && typeof query.page === 'string' && /^\d{1,6}$/.test(query.page)
    ? Math.max(1, Number(query.page)) : 1
  const profile = await getUserProfile(id, tab, page)
  if (!profile) notFound()
  const { user, shipments, receipts, shipmentCount, receiptCount, lastLogin } = profile
  const count = tab === 'shipments' ? shipmentCount : receiptCount
  const tabUrl = (section: string, next = 1) => `/admin/users/${id}?tab=${section}&page=${next}`

  return (
    <>
      <header className={shell.toolbar}><Link href="/admin/users">Back to users</Link></header>
      <h1>{user.name}</h1>
      <p>{user.email} · {roleLabels[user.role] ?? user.role}</p>
      <nav className={styles.tabs} aria-label="User profile sections">
        {(['summary', 'shipments', 'receipts'] as const).map(section => (
          <Link key={section} href={tabUrl(section)} aria-current={tab === section ? 'page' : undefined}>{section[0].toUpperCase() + section.slice(1)}</Link>
        ))}
      </nav>
      {tab === 'summary' && <section className={shell.card}>
        <h2>Account summary</h2>
        <dl className={styles.metrics}>
          <div><dt>Status</dt><dd>{statusLabels[user.status] ?? user.status}</dd></div>
          <div><dt>Balance</dt><dd>{naira.format(user.balance)}</dd></div>
          <div><dt>Shipments</dt><dd>{shipmentCount}</dd></div>
          <div><dt>Receipts</dt><dd>{receiptCount}</dd></div>
          <div><dt>Last recorded sign-in</dt><dd>{lastLogin ? shipmentDate(lastLogin, true) : 'No sign-in recorded'}</dd></div>
          <div><dt>Password change required</dt><dd>{user.must_change_password ? 'Yes' : 'No'}</dd></div>
        </dl>
        <div className={styles.actions}>
          <form action={toggleUserStatusAction} className={styles.actionForm}>
            <input type="hidden" name="user_id" value={user.id} />
            <button type="submit" className={styles.actionButton}>
              {user.status === 'active' ? 'Pause account' : 'Unpause account'}
            </button>
          </form>
          {Number(user.balance) > 0 && (
            <form action={emptyUserBalanceAction} className={styles.actionForm}>
              <input type="hidden" name="user_id" value={user.id} />
              <input type="text" name="note" className={styles.actionInput} placeholder="Reason for emptying balance" required aria-label="Reason for emptying balance" />
              <button type="submit" className={styles.dangerButton}>Empty balance</button>
            </form>
          )}
        </div>
      </section>}
      {tab === 'shipments' && <section className={shell.card}>
        <h2>Shipments</h2>
        {!shipments.length && <p>No shipments to show.</p>}
        <ul className={styles.list}>{shipments.map(shipment => <li key={shipment.tracking_number} className={styles.record}>
          <Link href={`/track/${shipment.tracking_number}`}>{shipment.tracking_number}</Link>
          <span>{shipment.origin} to {shipment.destination}</span>
          <span>{isStage(shipment.status) ? stageLabels[shipment.status] : shipment.status}</span>
        </li>)}</ul>
      </section>}
      {tab === 'receipts' && <section className={shell.card}>
        <h2>Receipts</h2>
        {!receipts.length && <p>No receipts to show.</p>}
        <ul className={styles.list}>{receipts.map(receipt => <li key={receipt.number} className={styles.record}>
          <b>{receipt.number}</b><span>{shipmentDate(receipt.created_at)}</span><span>{naira.format(receipt.fee)} fee</span>
        </li>)}</ul>
      </section>}
      {tab !== 'summary' && (page > 1 || page * pageSize < count) && <nav className={styles.pagination} aria-label="Activity pages">
        {page > 1 && <Link href={tabUrl(tab, page - 1)}>Previous</Link>}
        {page * pageSize < count && <Link href={tabUrl(tab, page + 1)}>Next</Link>}
      </nav>}
    </>
  )
}
