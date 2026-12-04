import Link from 'next/link'
import { notFound } from 'next/navigation'
import { requireSuperAdmin } from '../../../../lib/auth/account'
import { naira } from '../../../../lib/receipts/fields'
import { isStage, shipmentDate, stageLabels } from '../../../../lib/shipments/stages'
import shell from '../../overview/overview.module.css'
import controls from '../../users/users.module.css'
import { getReceipt } from '../data'
import styles from '../receipts.module.css'

export default async function ReceiptPage({ params }: { params: Promise<{ id: string }> }) {
  await requireSuperAdmin()
  const { id } = await params
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) notFound()
  const detail = await getReceipt(id)
  if (!detail) notFound()
  const { receipt, owner, shipment } = detail
  const linkedShipment = shipment && !shipment.deleted_at && !receipt.voided_at

  return (
    <>
      <header className={shell.toolbar}><strong>Admin</strong><Link href="/admin/receipts">Back to receipts</Link></header>
      <div className={`${shell.heading} ${styles.heading}`}>
        <h1>{receipt.number}</h1>
        <span className={receipt.voided_at ? controls.inactive : controls.active}>{receipt.voided_at ? 'Voided' : 'Valid'}</span>
      </div>
      <section className={`${shell.card} ${styles.summary}`}>
        <h2>Receipt details</h2>
        <dl className={controls.metrics}>
          <div><dt>Owner</dt><dd>{owner && !owner.deleted_at ? <Link href={`/admin/users/${owner.id}`}>{owner.name}</Link> : owner?.name ?? 'Unavailable'}</dd></div>
          <div><dt>Created</dt><dd>{shipmentDate(receipt.created_at, true)}</dd></div>
          <div><dt>Shipping fee</dt><dd>{naira.format(receipt.fee)}</dd></div>
          <div><dt>Shipment</dt><dd>
            {linkedShipment ? <Link href={`/admin/shipments/${shipment.id}`}>{shipment.tracking_number}</Link> : shipment?.tracking_number ?? 'Unavailable'}
            {linkedShipment && isStage(shipment.status) && <small>{stageLabels[shipment.status]}</small>}
          </dd></div>
          {receipt.voided_at && <div><dt>Voided on</dt><dd>{shipmentDate(receipt.voided_at, true)}</dd></div>}
        </dl>
      </section>
      <div className={`${shell.details} ${styles.summary}`}>
        <section className={shell.card}>
          <h2>Sender</h2>
          <dl className={controls.metrics}>
            <div><dt>Name</dt><dd>{receipt.sender_name}</dd></div>
            <div><dt>Phone</dt><dd>{receipt.sender_phone}</dd></div>
            <div><dt>Address</dt><dd>{receipt.sender_address}</dd></div>
          </dl>
        </section>
        <section className={shell.card}>
          <h2>Receiver</h2>
          <dl className={controls.metrics}>
            <div><dt>Name</dt><dd>{receipt.receiver_name}</dd></div>
            <div><dt>Phone</dt><dd>{receipt.receiver_phone}</dd></div>
            <div><dt>Address</dt><dd>{receipt.receiver_address}</dd></div>
          </dl>
        </section>
      </div>
      <section className={shell.card}>
        <h2>Package</h2>
        <dl className={controls.metrics}>
          <div><dt>Description</dt><dd>{receipt.items}</dd></div>
          <div><dt>Weight</dt><dd>{receipt.weight} kg</dd></div>
          <div><dt>Declared value</dt><dd>{naira.format(receipt.declared_value)}</dd></div>
          <div><dt>Route</dt><dd>{receipt.origin} to {receipt.destination}</dd></div>
        </dl>
      </section>
    </>
  )
}
