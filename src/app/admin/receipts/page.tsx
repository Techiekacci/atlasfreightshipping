import Form from 'next/form'
import Link from 'next/link'
import { requireSuperAdmin } from '../../../lib/auth/account'
import { naira } from '../../../lib/receipts/fields'
import { shipmentDate } from '../../../lib/shipments/stages'
import shell from '../overview/overview.module.css'
import controls from '../users/users.module.css'
import { listReceipts, pageSize } from './data'
import styles from './receipts.module.css'

export default async function ReceiptsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireSuperAdmin()
  const params = await searchParams
  const q = typeof params.q === 'string' ? params.q.trim().slice(0, 120) : ''
  const status = params.status === 'valid' || params.status === 'voided' ? params.status : ''
  const page = typeof params.page === 'string' && /^\d{1,6}$/.test(params.page) ? Math.max(1, Number(params.page)) : 1
  const { receipts, count } = await listReceipts(q, status, page)
  const pageUrl = (next: number) => `/admin/receipts?${new URLSearchParams({ q, status, page: String(next) })}`

  return (
    <>
      <header className={shell.toolbar}><strong>Admin</strong></header>
      <h1>Receipts</h1>
      <p>Open a receipt to review its package, fee, and shipment.</p>
      <Form action="/admin/receipts" className={`${shell.search} ${controls.filters}`}>
        <label>Search receipts<input type="search" name="q" placeholder="Search by receipt number or name" defaultValue={q} maxLength={120} /></label>
        <label>Status<select name="status" defaultValue={status}>
          <option value="">All statuses</option><option value="valid">Valid</option><option value="voided">Voided</option>
        </select></label>
        <button>Filter</button>
      </Form>
      <section className={shell.card} aria-label="Receipt results">
        {!receipts.length && <p>No receipts match these filters.</p>}
        <ul className={controls.list}>{receipts.map(receipt => (
          <li key={receipt.id}>
            <Link className={styles.receipt} href={`/admin/receipts/${receipt.id}`}>
              <span><b>{receipt.number}</b><small>{receipt.sender_name} · {naira.format(receipt.fee)}</small></span>
              <span>To {receipt.receiver_name}, {receipt.destination}</span>
              <span>{shipmentDate(receipt.created_at)}</span>
              <span className={receipt.voided_at ? controls.inactive : controls.active}>{receipt.voided_at ? 'Voided' : 'Valid'}</span>
            </Link>
          </li>
        ))}</ul>
      </section>
      {(page > 1 || page * pageSize < count) && <nav className={controls.pagination} aria-label="Receipt results pages">
        {page > 1 && <Link href={pageUrl(page - 1)}>Previous</Link>}
        {page * pageSize < count && <Link href={pageUrl(page + 1)}>Next</Link>}
      </nav>}
    </>
  )
}
