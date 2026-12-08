import Form from 'next/form'
import type { Metadata } from 'next'
import Link from 'next/link'
import { requireAccount } from '../../lib/auth/account'
import { createSupabaseServiceClient } from '../../lib/supabase/server'
import { naira } from '../../lib/receipts/fields'
import { getOwnedShipments, shipmentPageSize } from '../../lib/shipments/data'
import { isStage, shipmentDate, stageLabels, stages } from '../../lib/shipments/stages'
import styles from '../track/tracking.module.css'
import dashboard from './dashboard.module.css'
import { UpdateShipment } from './update-shipment'
import { DeleteShipment } from './delete-shipment'
import { EditDate } from './edit-date'
import { ShipmentFilterLink } from './shipment-filter-link'
import { AccountNumber } from './account-number'
import { ServiceChooser } from '../receipts/service-chooser'

export const metadata: Metadata = { robots: { index: false } }

type SearchParams = Record<string, string | string[] | undefined>

export default async function DashboardPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const account = await requireAccount(false, '/dashboard')
  const params = await searchParams
  const rawNumber = typeof params.number === 'string' ? params.number.trim().toUpperCase() : ''
  const number = /^[A-Z0-9-]{0,12}$/.test(rawNumber) ? rawNumber : ''
  const status = typeof params.status === 'string' && isStage(params.status) ? params.status : null
  const page = typeof params.page === 'string' && /^\d{1,6}$/.test(params.page) ? Math.max(1, Number(params.page)) : 1
  const [{ shipments, count }, accountNumber] = await Promise.all([
    getOwnedShipments(account.id, number, status, page),
    createSupabaseServiceClient().from('users').select('account_number').eq('id', account.id).maybeSingle(),
  ])

  function pageUrl(target: number, filter = status) {
    return `/dashboard?${new URLSearchParams({ number, status: filter || '', page: String(target) })}`
  }

  return (
    <main className={`${styles.screen} ${dashboard.screen}`}>
      <header className={dashboard.header}>
        <Link href="/" className={dashboard.brand}>Atlas<span>Freight</span>Shipping</Link>
        {(account.role === 'user' || account.role === 'super_admin') && (
          <ServiceChooser className={dashboard.receipt} complimentary={account.role === 'super_admin'} />
        )}
      </header>
      <section className={dashboard.balance} aria-labelledby="dashboard-title">
        <h1 id="dashboard-title">Dashboard</h1>
        <p>Available balance</p>
        <strong>{naira.format(account.balance)}</strong>
        <button type="button" className={dashboard.fund} disabled>
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M21 9V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h9M3 8h16m-1 5v8m-4-4h8" />
          </svg>
          Fund account
        </button>
      </section>
      {accountNumber.data?.account_number && <AccountNumber number={accountNumber.data.account_number} />}
      <div className={dashboard.sectionHeader} id="my-shipments">
        <h2>My shipments</h2>
        <Form className={dashboard.search} action="/dashboard">
          <input name="number" aria-label="Tracking number" defaultValue={number} placeholder="Search tracking number" maxLength={12} />
          {status && <input type="hidden" name="status" value={status} />}
          <button className={styles.button}>Search</button>
        </Form>
      </div>
      <nav className={dashboard.filters} aria-label="Filter shipments by status">
        <ShipmentFilterLink href={pageUrl(1, null)} current={!status}>All</ShipmentFilterLink>
        {stages.map(stage => (
          <ShipmentFilterLink key={stage} href={pageUrl(1, stage)} current={status === stage}>{stageLabels[stage]}</ShipmentFilterLink>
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
            <div className={`${styles.actions} ${dashboard.shipmentActions}`}>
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
              <Link className={styles.button} href={`/ticket/${shipment.receipt_id}?print=1`}>Receipt</Link>
              <EditDate
                id={shipment.id}
                trackingNumber={shipment.tracking_number}
                createdAt={(shipment as { created_at?: string }).created_at}
                eta={shipment.eta}
              />
              <Link className={styles.button} href={`/ticket/${shipment.receipt_id}`}>Ticket</Link>
              {account.role === 'user' && <DeleteShipment id={shipment.id} trackingNumber={shipment.tracking_number} />}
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
