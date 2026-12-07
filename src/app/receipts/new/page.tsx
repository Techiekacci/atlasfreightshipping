import { randomUUID } from 'node:crypto'
import type { Metadata } from 'next'
import Link from 'next/link'
import { requireAccount } from '../../../lib/auth/account'
import { getShippingFee } from '../../../lib/receipts/data'
import { ReceiptForm } from './receipt-form'
import styles from '../receipt.module.css'

export const metadata: Metadata = { robots: { index: false } }

export default async function NewReceiptPage({ searchParams }: { searchParams: Promise<{ service?: string | string[] }> }) {
  const [account, query] = await Promise.all([requireAccount(), searchParams])
  const service = query.service === 'logistics' ? 'logistics' : 'shipping'
  const complimentary = account.role === 'super_admin'
  const fee = complimentary ? 0 : await getShippingFee()
  const returnPath = complimentary ? '/admin/shipments' : '/dashboard'

  return (
    <main className={styles.screen}>
      <header className={styles.receiptHeader}>
        <h1>{service === 'logistics' ? 'Create logistics' : complimentary ? 'Create free shipment' : 'New receipt'}</h1>
        <Link href={returnPath} className={styles.receiptClose} aria-label="Cancel shipment creation">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="m6 6 12 12M18 6 6 18" />
          </svg>
        </Link>
        <p>Fill in the receipt first. The tracking number is created from it.</p>
      </header>
      {fee === null ? <p role="alert">The shipping fee is unavailable. Try again later.</p> : (
        <ReceiptForm submissionId={randomUUID()} balance={Number(account.balance)} fee={fee} complimentary={complimentary} service={service} />
      )}
    </main>
  )
}
