import styles from '../receipt.module.css'

export default function LoadingReceipt() {
  return (
    <main className={styles.screen} aria-busy="true">
      <h1>New receipt</h1>
      <p role="status">Loading shipment form…</p>
    </main>
  )
}
