import { BrandLoader } from '../../brand-loader'
import styles from '../../receipts/receipt.module.css'

export default function LoadingTicket() {
  return (
    <main className={styles.screen} aria-busy="true">
      <h1>Receipt and ticket</h1>
      <BrandLoader label="Loading your ticket…" />
    </main>
  )
}
