import Form from 'next/form'
import Link from 'next/link'
import { requireSuperAdmin } from '../../../lib/auth/account'
import { naira } from '../../../lib/receipts/fields'
import { shipmentDate } from '../../../lib/shipments/stages'
import shell from '../overview/overview.module.css'
import controls from '../users/users.module.css'
import { listTransactions, pageSize, transactionLabels, type TransactionType } from './data'
import styles from './transactions.module.css'

export default async function TransactionsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireSuperAdmin()
  const params = await searchParams
  const account = typeof params.account === 'string' ? params.account.trim().slice(0, 120) : ''
  const type = typeof params.type === 'string' && Object.hasOwn(transactionLabels, params.type)
    ? params.type as TransactionType : null
  const page = typeof params.page === 'string' && /^\d{1,6}$/.test(params.page) ? Math.max(1, Number(params.page)) : 1
  const { entries, count } = await listTransactions(account, type, page)
  const pageUrl = (next: number) => `/admin/transactions?${new URLSearchParams({ account, type: type ?? '', page: String(next) })}`

  return (
    <>
      <header className={shell.toolbar}><strong>Admin</strong></header>
      <h1>Transactions</h1>
      <p>Every balance change, in one ledger.</p>
      <Form action="/admin/transactions" className={`${shell.search} ${controls.filters}`}>
        <label>Account<input type="search" name="account" placeholder="Search by name or email" defaultValue={account} maxLength={120} /></label>
        <label>Type<select name="type" defaultValue={type ?? ''}>
          <option value="">All types</option>
          {Object.entries(transactionLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select></label>
        <button>Filter</button>
      </Form>
      <section className={shell.card} aria-label="Transaction results">
        {!entries.length ? <p>No transactions match these filters.</p> : (
          <table className={styles.ledger}>
            <thead><tr><th scope="col">Date</th><th scope="col">Account</th><th scope="col">Type</th><th scope="col">Details</th><th scope="col">Amount</th></tr></thead>
            <tbody>
              {entries.map(entry => (
                <tr key={entry.id}>
                  <td><time dateTime={entry.created_at}>{shipmentDate(entry.created_at, true)}</time></td>
                  <td>{entry.account.deleted_at
                    ? entry.account.name : <Link href={`/admin/users/${entry.account.id}`}>{entry.account.name}</Link>}
                    <small>{entry.account.email}</small>
                  </td>
                  <td>{transactionLabels[entry.type] ?? entry.type}</td>
                  <td>
                    {entry.note || '—'}
                    {entry.receiptNumber && <small><Link href={`/admin/receipts/${entry.related_id}`}>{entry.receiptNumber}</Link></small>}
                  </td>
                  <td className={entry.amount < 0 ? styles.debit : entry.amount > 0 ? styles.credit : undefined}>
                    <b>{entry.amount > 0 ? '+' : ''}{naira.format(entry.amount)}</b>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
      {(page > 1 || page * pageSize < count) && <nav className={controls.pagination} aria-label="Transaction result pages">
        {page > 1 && <Link href={pageUrl(page - 1)}>Previous</Link>}
        {page * pageSize < count && <Link href={pageUrl(page + 1)}>Next</Link>}
      </nav>}
    </>
  )
}
