import Link from 'next/link'
import { notFound } from 'next/navigation'
import { requireSuperAdmin } from '../../../../lib/auth/account'
import { isStage, shipmentDate, stageLabels } from '../../../../lib/shipments/stages'
import shell from '../../overview/overview.module.css'
import controls from '../../users/users.module.css'
import tracking from '../../../track/tracking.module.css'
import { UpdateShipment } from '../../../dashboard/update-shipment'
import { getShipment, pageSize } from '../data'
import styles from '../shipments.module.css'

export default async function ShipmentPage({ params, searchParams }: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ page?: string }>
}) {
  const admin = await requireSuperAdmin()
  const { id } = await params
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) notFound()
  const query = await searchParams
  const page = typeof query.page === 'string' && /^\d{1,6}$/.test(query.page) ? Math.max(1, Number(query.page)) : 1
  const detail = await getShipment(id, page)
  if (!detail) notFound()
  const { shipment, updates, count } = detail
  const status = isStage(shipment.status) ? shipment.status : null

  return (
    <>
      <header className={shell.toolbar}><Link href="/admin/shipments">Back to shipments</Link></header>
      <div className={`${shell.heading} ${styles.heading}`}>
        <h1>{shipment.tracking_number}</h1>
        <div className={tracking.actions}>
          {shipment.owner?.id === admin.id && <>
            {status && <UpdateShipment
              id={shipment.id}
              trackingNumber={shipment.tracking_number}
              stage={status}
              currentLocation={shipment.current_location}
              publicUpdate={shipment.public_update ?? ''}
              publicDescription={shipment.public_update_description ?? ''}
            />}
            <Link href={`/ticket/${shipment.receipt_id}`}>View ticket</Link>
          </>}
          <Link href={`/track/${shipment.tracking_number}`}>Open public tracking</Link>
        </div>
      </div>
      <section className={`${shell.card} ${styles.summary}`}>
        <h2>Shipment details</h2>
        <dl className={controls.metrics}>
          <div><dt>Owner</dt><dd>
            {shipment.owner && !shipment.owner.deleted_at ? <Link href={`/admin/users/${shipment.owner.id}`}>{shipment.owner.name}</Link> : 'Unavailable'}
          </dd></div>
          <div><dt>Status</dt><dd className={`${tracking.tag} ${status ? tracking[status] : ''}`}>{status ? stageLabels[status] : shipment.status}</dd></div>
          <div><dt>Origin</dt><dd>{shipment.origin}</dd></div>
          <div><dt>Destination</dt><dd>{shipment.destination}</dd></div>
          <div><dt>Current location</dt><dd>{shipment.current_location}</dd></div>
          <div><dt>Estimated delivery</dt><dd>{shipment.eta ? shipmentDate(shipment.eta) : 'Not set'}</dd></div>
          <div><dt>Receipt number</dt><dd>{shipment.receipt?.number ?? 'Unavailable'}</dd></div>
          <div><dt>Created</dt><dd>{shipmentDate(shipment.created_at, true)}</dd></div>
        </dl>
      </section>
      <section className={shell.card}>
        <h2>Update history</h2>
        {!updates.length && <p>No updates to show.</p>}
        <ol className={controls.list}>{updates.map(update => (
          <li key={update.id} className={styles.history}>
            <div className={shell.heading}>
              <b>{isStage(update.stage) ? stageLabels[update.stage] : update.stage}</b>
              <time dateTime={update.created_at}>{shipmentDate(update.created_at, true)}</time>
            </div>
            <p>{update.location}{update.author?.name ? ` · ${update.author.name}` : ''}</p>
            {update.note && <p>{update.note}</p>}
          </li>
        ))}</ol>
      </section>
      {(page > 1 || page * pageSize < count) && <nav className={controls.pagination} aria-label="Shipment history pages">
        {page > 1 && <Link href={`?page=${page - 1}`}>Previous</Link>}
        {page * pageSize < count && <Link href={`?page=${page + 1}`}>Next</Link>}
      </nav>}
    </>
  )
}
