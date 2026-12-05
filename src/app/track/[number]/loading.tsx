import styles from '../tracking.module.css'

export default function LoadingTracking() {
  return (
    <main className={styles.screen} aria-busy="true">
      <h1>Track your shipment</h1>
      <p role="status">Loading tracking details…</p>
    </main>
  )
}
