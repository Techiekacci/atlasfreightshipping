import type { Metadata } from 'next'
import { headers } from 'next/headers'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { toDataURL } from 'qrcode'
import { requireAccount } from '../../../lib/auth/account'
import { getReceiptTicket } from '../../../lib/receipts/data'
import { receiptIdPattern } from '../../../lib/receipts/fields'
import styles from './ticket.module.css'
import { PrintButton } from './print-button'

export const metadata: Metadata = { robots: { index: false } }

const receiptDate = new Intl.DateTimeFormat('en-NG', { dateStyle: 'long', timeZone: 'Africa/Lagos' })

export default async function TicketPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ print?: string }>
}) {
  const account = await requireAccount()
  const [{ id }, query] = await Promise.all([params, searchParams])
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
      <div className={styles.bar}>
        <span className={styles.barTitle}>Shipping receipt</span>
        <div className={styles.actions}>
          <PrintButton autoPrint={query.print === '1'} />
          {account.role === 'super_admin'
            ? <Link className={styles.outline} href={`/admin/shipments/${shipment.id}`}>Manage shipment</Link>
            : <Link className={styles.outline} href="/dashboard">Back to dashboard</Link>}
        </div>
      </div>

      <article className={styles.sheet}>
        <div className={styles.top}>
          <div className={styles.brand}>
            <Image className={styles.mark} src="/loader-iconmark.png" alt="AtlasFreightShipping logo mark" width={38} height={38} unoptimized />
            <div className={styles.word}>Atlas<b>Freight</b>Shipping</div>
          </div>
          <div className={styles.doc}>Shipping receipt</div>
        </div>

        <div className={styles.head}>
          <div className={styles.meta}>
            <div className={styles.metaFull}>
              <small>Receipt number</small>
              <b className={styles.receiptNumber}>{receipt.number}</b>
            </div>
            <div>
              <small>Arrival date</small>
              <b>{shipment.eta ? receiptDate.format(new Date(shipment.eta)) : '—'}</b>
            </div>
            <div>
              <small>Issue date</small>
              <b>{receiptDate.format(new Date(receipt.created_at))}</b>
            </div>
            <div>
              <small>Origin</small>
              <b>{receipt.origin}</b>
            </div>
            <div>
              <small>Destination</small>
              <b>{receipt.destination}</b>
            </div>
          </div>
          <div className={styles.trk}>
            <div>
              <span className={styles.k}>Tracking number</span>
              <div className={styles.tn}>{shipment.tracking_number}</div>
              <p>Scan the code to see where this shipment is.</p>
            </div>
            <div className={styles.qrBox}>
              <Image src={qr} alt={`Tracking QR code for ${shipment.tracking_number}`} width={104} height={104} unoptimized />
            </div>
          </div>
        </div>

        <div>
          <div className={styles.sec}>1. Sender and receiver</div>
          <div className={styles.parties}>
            <div>
              <div className={styles.role}>Sender details</div>
              <div className={styles.row}><span className={styles.k}>Name</span><b>{receipt.sender_name}</b></div>
              <div className={styles.row}><span className={styles.k}>Address</span><span>{receipt.sender_address}</span></div>
              <div className={styles.row}><span className={styles.k}>Contact</span><span>{receipt.sender_phone}</span></div>
            </div>
            <div>
              <div className={styles.role}>Receiver details</div>
              <div className={styles.row}><span className={styles.k}>Name</span><b>{receipt.receiver_name}</b></div>
              <div className={styles.row}><span className={styles.k}>Address</span><span>{receipt.receiver_address}</span></div>
              <div className={styles.row}><span className={styles.k}>Contact</span><span>{receipt.receiver_phone}</span></div>
            </div>
          </div>
        </div>

        <div>
          <div className={styles.sec}>2. Item details</div>
          <table className={styles.table}>
            <thead>
              <tr>
                <th className={styles.colQty}>Qty</th>
                <th className={styles.colPackaging}>Packaging</th>
                <th>Description</th>
                <th className={styles.colWeight}>Weight (kg)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className={styles.colQty}>01</td>
                <td>Package</td>
                <td>{receipt.items}</td>
                <td className={styles.colWeight}>{Number(receipt.weight).toFixed(2)}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className={styles.note}>System-generated receipt. Track this shipment with the tracking number or the QR code.</div>
      </article>
    </main>
  )
}
