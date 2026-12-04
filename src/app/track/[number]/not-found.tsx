import { TrackingSearch } from '../search'
import styles from '../tracking.module.css'

export default function TrackingNotFound() {
  return (
    <main className={styles.screen}>
      <h1>Shipment not found</h1>
      <p>Check the tracking number and try again.</p>
      <TrackingSearch />
    </main>
  )
}
