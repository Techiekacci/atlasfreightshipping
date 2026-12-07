import type { Metadata } from 'next'
import { headers } from 'next/headers'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { toDataURL } from 'qrcode'
import { requireAccount } from '../../../lib/auth/account'
import { getReceiptTicket } from '../../../lib/receipts/data'
import { naira, receiptIdPattern } from '../../../lib/receipts/fields'
import styles from '../../receipts/receipt.module.css'
import { PrintButton } from './print-button'

export const metadata: Metadata = { robots: { index: false } }

const receiptDate = new Intl.DateTimeFormat('en-NG', { dateStyle: 'long', timeZone: 'Africa/Lagos' })

export default async function TicketPage({ params }: { params: Promise<{ id: string }> }) {
  const account = await requireAccount()
  const { id } = await params
  if (!receiptIdPattern.test(id)) notFound()
  const ticket = await getReceiptTicket(account.id, id)
  if (!ticket) notFound()

  const { receipt, shipment } = ticket
  const host = (await headers()).get('host')
  if (!host || !/^[a-z0-9.:[\]-]+$/i.test(host)) throw new Error('Unable to identify the tracking host.')
  const protocol = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i.test(host) ? 'http' : 'https'
  const url = new URL(`/track/${shipment.tracking_number}`, `${protocol}://${host}`)
  const qr = await toDataURL(url.href, { errorCorrectionLevel: 'M', margin: 4, width: 192 })

  return (
    <main className={styles.screen}>
      <div className={styles.top}>
        <h1>Receipt and ticket</h1>
        <div className={styles.actions}>
          <PrintButton />
          {account.role === 'super_admin'
            ? <Link className={styles.outline} href={`/admin/shipments/${shipment.id}`}>Manage shipment</Link>
            : <Link className={styles.outline} href="/dashboard">Back to dashboard</Link>}
        </div>
      </div>
      <article className={`${styles.card} ${styles.ticket}`}>
        <div>
          <h2>Receipt {receipt.number}</h2>
          <dl className={`${styles.grid} ${styles.values}`}>
            <div><dt>Date</dt><dd>{receiptDate.format(new Date(receipt.created_at))}</dd></div>
            <div><dt>Shipping fee</dt><dd>{Number(receipt.fee) === 0 ? 'Free' : `${naira.format(receipt.fee)} (paid from balance)`}</dd></div>
            <div><dt>Sender</dt><dd>{receipt.sender_name} · {receipt.sender_phone}</dd></div>
            <div><dt>Receiver</dt><dd>{receipt.receiver_name} · {receipt.receiver_phone}</dd></div>
            <div><dt>Items</dt><dd>{receipt.items}</dd></div>
            <div><dt>Weight and value</dt><dd>{receipt.weight} kg · {naira.format(receipt.declared_value)}</dd></div>
            <div><dt>Origin</dt><dd>{receipt.origin}</dd></div>
            <div><dt>Destination</dt><dd>{receipt.destination}</dd></div>
          </dl>
        </div>
        <div className={styles.tracking}>
          <p>Tracking number</p>
          <strong>{shipment.tracking_number}</strong>
          <Image src={qr} alt={`Tracking QR code for ${shipment.tracking_number}`} width={152} height={152} unoptimized />
          <p>Scan to track this shipment</p>
        </div>
      </article>
    </main>
  )
}
