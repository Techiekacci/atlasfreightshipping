import { randomUUID } from 'node:crypto'
import type { Metadata } from 'next'
import { requireAccount } from '../../../lib/auth/account'
import { getShippingFee } from '../../../lib/receipts/data'
import { ReceiptForm } from './receipt-form'
import styles from '../receipt.module.css'

export const metadata: Metadata = { robots: { index: false } }

export default async function NewReceiptPage() {
  const [account, fee] = await Promise.all([requireAccount(), getShippingFee()])

  return (
    <main className={styles.screen}>
      <h1>New receipt</h1>
      <p>Fill in the receipt first. The tracking number is created from it.</p>
      {fee === null ? <p role="alert">The shipping fee is unavailable. Try again later.</p> : (
        <ReceiptForm submissionId={randomUUID()} balance={Number(account.balance)} fee={fee} />
      )}
    </main>
  )
}
