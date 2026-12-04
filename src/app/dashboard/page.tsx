import type { Metadata } from 'next'
import Link from 'next/link'
import { requireAccount } from '../../lib/auth/account'
import { naira } from '../../lib/receipts/fields'
import { getOwnedShipments, shipmentPageSize } from '../../lib/shipments/data'
import { isStage, shipmentDate, stageLabels, stages } from '../../lib/shipments/stages'
import styles from '../track/tracking.module.css'
import { UpdateShipment } from './update-shipment'

export const metadata: Metadata = { robots: { index: false } }

type SearchParams = Record<string, string | string[] | undefined>

export default async function DashboardPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const account = await requireAccount()
  const params = await searchParams
  const rawNumber = typeof params.number === 'string' ? params.number.trim().toUpperCase() : ''
  const number = /^[A-Z0-9-]{0,12}$/.test(rawNumber) ? rawNumber : ''
  const status = typeof params.status === 'string' && isStage(params.status) ? params.status : null
  const page = typeof params.page === 'string' && /^\d{1,6}$/.test(params.page) ? Math.max(1, Number(params.page)) : 1
  const { shipments, count } = await getOwnedShipments(account.id, number, status, page)

  function pageUrl(target: number) {
    return `/dashboard?${new URLSearchParams({ number, status: status || '', page: String(target) })}`
  }

  return (
    <main className={`${styles.screen} ${styles.wide}`}>
      <div className={`${styles.row} ${styles.heading}`}>
        <h1>Dashboard</h1>
        <Link href="/account">Your account</Link>
      </div>
      <section className={`${styles.card} ${styles.balance} ${styles.row}`} aria-label="Available balance">
        <div><small>Available balance</small><b>{naira.format(account.balance)}</b></div>
        {(account.role === 'user' || account.role === 'super_admin') && <Link className={`${styles.button} ${styles.primary}`} href="/receipts/new">New receipt</Link>}
      </section>
      <div className={styles.row}>
        <h2>My shipments</h2>
        <form className={`${styles.actions} ${styles.filter}`} action="/dashboard" method="get">
          <label>Tracking number<input name="number" defaultValue={number} placeholder="Search tracking number" maxLength={12} /></label>
          <label>Status
            <select name="status" defaultValue={status ?? ''}>
              <option value="">All statuses</option>
              {stages.map(stage => <option key={stage} value={stage}>{stageLabels[stage]}</option>)}
            </select>
          </label>
          <button className={styles.button}>Filter</button>
        </form>
      </div>
      <section className={styles.card} aria-label="Shipments">
        {!shipments.length && <p>{number || status ? 'No shipments match these filters.' : 'No shipments to show.'}</p>}
        {shipments.map(shipment => (
          <article className={styles.shipment} key={shipment.id}>
            <div className={styles.actions}>
              <b>{shipment.tracking_number}</b>
              <span className={`${styles.tag} ${styles[shipment.status]}`}>{stageLabels[shipment.status]}</span>
              {shipment.eta && <small>ETA {shipmentDate(shipment.eta)}</small>}
            </div>
            <div className={styles.route}>
              <progress className={styles.progress} max={stages.length - 1} value={stages.indexOf(shipment.status)} aria-label="Route progress" />
              <div className={styles.stops}>
                <span><b>{shipment.origin}</b><small>Origin</small></span>
                <span><b>{shipment.current_location}</b><small>Now</small></span>
                <span><b>{shipment.destination}</b><small>Destination</small></span>
              </div>
            </div>
            <div className={styles.actions}>
              <UpdateShipment key={`${shipment.status}:${shipment.current_location}`} id={shipment.id} stage={shipment.status} currentLocation={shipment.current_location} />
              <Link className={styles.button} href={`/track/${shipment.tracking_number}`}>Track</Link>
              <Link className={styles.button} href={`/ticket/${shipment.receipt_id}`}>Ticket</Link>
            </div>
          </article>
        ))}
      </section>
      {(page > 1 || page * shipmentPageSize < count) && (
        <nav className={styles.actions} aria-label="Shipment pages">
          {page > 1 && <Link className={styles.button} href={pageUrl(page - 1)}>Previous</Link>}
          {page * shipmentPageSize < count && <Link className={styles.button} href={pageUrl(page + 1)}>Next</Link>}
        </nav>
      )}
    </main>
  )
}
