import type { Metadata } from 'next'
import Link from 'next/link'
import { requireAccount } from '../../lib/auth/account'
import { naira } from '../../lib/receipts/fields'
import { getOwnedShipments, shipmentPageSize } from '../../lib/shipments/data'
import { isStage, shipmentDate, stageLabels, stages } from '../../lib/shipments/stages'
import styles from '../track/tracking.module.css'
import dashboard from './dashboard.module.css'
import { UpdateShipment } from './update-shipment'

export const metadata: Metadata = { robots: { index: false } }

type SearchParams = Record<string, string | string[] | undefined>

export default async function DashboardPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const account = await requireAccount(false, '/dashboard')
  const params = await searchParams
  const rawNumber = typeof params.number === 'string' ? params.number.trim().toUpperCase() : ''
  const number = /^[A-Z0-9-]{0,12}$/.test(rawNumber) ? rawNumber : ''
  const status = typeof params.status === 'string' && isStage(params.status) ? params.status : null
  const page = typeof params.page === 'string' && /^\d{1,6}$/.test(params.page) ? Math.max(1, Number(params.page)) : 1
  const { shipments, count } = await getOwnedShipments(account.id, number, status, page)

  function pageUrl(target: number, filter = status) {
    return `/dashboard?${new URLSearchParams({ number, status: filter || '', page: String(target) })}`
  }

  return (
    <main className={`${styles.screen} ${dashboard.screen}`}>
      <header className={dashboard.header}>
        <Link href="/" className={dashboard.brand}>Atlas<span>Freight</span>Shipping</Link>
        <nav className={dashboard.navigation} aria-label="Dashboard navigation">
          <Link href="/dashboard" aria-current="page">Dashboard</Link>
          <a href="#my-shipments">My shipments</a>
          <Link href="/account">Your account</Link>
        </nav>
        {(account.role === 'user' || account.role === 'super_admin') && (
          <Link className={dashboard.receipt} href="/receipts/new"><span>New receipt</span><span aria-hidden="true">↗</span></Link>
        )}
      </header>
      <section className={dashboard.balance} aria-labelledby="dashboard-title">
        <h1 id="dashboard-title">Dashboard</h1>
        <p>Available balance</p>
        <strong>{naira.format(account.balance)}</strong>
      </section>
      <div className={dashboard.sectionHeader} id="my-shipments">
        <h2>My shipments</h2>
        <form className={dashboard.search} action="/dashboard" method="get">
          <input name="number" aria-label="Tracking number" defaultValue={number} placeholder="Search tracking number" maxLength={12} />
          {status && <input type="hidden" name="status" value={status} />}
          <button className={styles.button}>Search</button>
        </form>
      </div>
      <nav className={dashboard.filters} aria-label="Filter shipments by status">
        <Link href={pageUrl(1, null)} aria-current={!status ? 'true' : undefined}>All</Link>
        {stages.map(stage => (
          <Link key={stage} href={pageUrl(1, stage)} aria-current={status === stage ? 'true' : undefined}>{stageLabels[stage]}</Link>
        ))}
      </nav>
      <section className={dashboard.shipments} aria-label="Shipments">
        {!shipments.length && <p className={dashboard.empty}>{number || status ? 'No shipments match these filters.' : 'No shipments to show.'}</p>}
        {shipments.map(shipment => (
          <article className={dashboard.shipment} key={shipment.id}>
            <div>
              <b className={dashboard.trackingNumber}>{shipment.tracking_number}</b>
              <div className={styles.actions}>
                <span className={`${styles.tag} ${styles[shipment.status]}`}>{stageLabels[shipment.status]}</span>
                {shipment.eta && <small>ETA {shipmentDate(shipment.eta)}</small>}
              </div>
            </div>
            <div className={dashboard.route}>
              <progress className={styles.progress} max={stages.length - 1} value={stages.indexOf(shipment.status)} aria-label="Route progress" />
              <div className={styles.stops}>
                <span><b>{shipment.origin}</b><small>Origin</small></span>
                <span><b>{shipment.current_location}</b><small>Now</small></span>
                <span><b>{shipment.destination}</b><small>Destination</small></span>
              </div>
            </div>
            <div className={styles.actions}>
              <UpdateShipment
                key={JSON.stringify([shipment.status, shipment.current_location, shipment.public_update, shipment.public_update_description])}
                id={shipment.id}
                trackingNumber={shipment.tracking_number}
                stage={shipment.status}
                currentLocation={shipment.current_location}
                publicUpdate={shipment.public_update ?? ''}
                publicDescription={shipment.public_update_description ?? ''}
              />
              <Link className={styles.button} href={`/track/${shipment.tracking_number}`}>Track</Link>
              <Link className={styles.button} href={`/ticket/${shipment.receipt_id}`}>Ticket</Link>
            </div>
          </article>
        ))}
      </section>
      {(page > 1 || page * shipmentPageSize < count) && (
        <nav className={`${styles.actions} ${dashboard.pagination}`} aria-label="Shipment pages">
          {page > 1 && <Link className={styles.button} href={pageUrl(page - 1)}>Previous</Link>}
          {page * shipmentPageSize < count && <Link className={styles.button} href={pageUrl(page + 1)}>Next</Link>}
        </nav>
      )}
    </main>
  )
}
