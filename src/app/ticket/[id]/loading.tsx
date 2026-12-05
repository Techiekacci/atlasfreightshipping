import styles from '../../receipts/receipt.module.css'

export default function LoadingTicket() {
  return (
    <main className={styles.screen} aria-busy="true">
      <h1>Receipt and ticket</h1>
      <p role="status">Loading your ticket…</p>
    </main>
  )
}
