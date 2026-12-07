import Form from 'next/form'
import Link from 'next/link'
import { requireSuperAdmin } from '../../../lib/auth/account'
import { isStage, shipmentDate, stageLabels, stages } from '../../../lib/shipments/stages'
import shell from '../overview/overview.module.css'
import controls from '../users/users.module.css'
import tracking from '../../track/tracking.module.css'
import { listShipments, pageSize } from './data'
import styles from './shipments.module.css'
import { ServiceChooser } from '../../receipts/service-chooser'

export default async function ShipmentsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireSuperAdmin()
  const params = await searchParams
  const q = typeof params.q === 'string' ? params.q.trim().slice(0, 120) : ''
  const stage = typeof params.stage === 'string' && isStage(params.stage) ? params.stage : null
  const page = typeof params.page === 'string' && /^\d{1,6}$/.test(params.page) ? Math.max(1, Number(params.page)) : 1
  const { shipments, count } = await listShipments(q, stage, page)
  const pageUrl = (next: number) => `/admin/shipments?${new URLSearchParams({ q, stage: stage ?? '', page: String(next) })}`

  return (
    <>
      <header className={shell.toolbar}>
        <h1>Shipments</h1>
        <ServiceChooser className={shell.primary} complimentary />
      </header>
      <p>Open a shipment to view its route and update history.</p>
      <Form className={`${shell.search} ${controls.filters}`} action="/admin/shipments">
        <label>Search shipments<input name="q" type="search" placeholder="Search by tracking number or owner" maxLength={120} defaultValue={q} /></label>
        <label>Status<select name="stage" defaultValue={stage ?? ''}>
          <option value="">All statuses</option>
          {stages.map(item => <option key={item} value={item}>{stageLabels[item]}</option>)}
        </select></label>
        <button>Filter</button>
      </Form>
      <section className={shell.card} aria-label="Shipment results">
        {!shipments.length && <p>No shipments match these filters.</p>}
        <ul className={controls.list}>{shipments.map(shipment => {
          const status = isStage(shipment.status) ? shipment.status : null
          return (
            <li key={shipment.id}>
              <Link className={styles.shipment} href={`/admin/shipments/${shipment.id}`}>
                <span><b>{shipment.tracking_number}</b><small>{shipment.owner?.name ?? 'Unknown owner'}</small></span>
                <span>{shipment.origin} to {shipment.destination}</span>
                <span className={`${tracking.tag} ${status ? tracking[status] : ''}`}>{status ? stageLabels[status] : shipment.status}</span>
                <span>{shipment.eta ? `ETA ${shipmentDate(shipment.eta)}` : shipmentDate(shipment.created_at)}</span>
              </Link>
            </li>
          )
        })}</ul>
      </section>
      {(page > 1 || page * pageSize < count) && <nav className={controls.pagination} aria-label="Shipment results pages">
        {page > 1 && <Link href={pageUrl(page - 1)}>Previous</Link>}
        {page * pageSize < count && <Link href={pageUrl(page + 1)}>Next</Link>}
      </nav>}
    </>
  )
}
