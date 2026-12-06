import { BrandLoader } from '../../brand-loader'
import styles from '../tracking.module.css'

export default function LoadingTracking() {
  return (
    <main className={styles.screen} aria-busy="true">
      <h1>Track your shipment</h1>
      <BrandLoader label="Loading tracking details…" />
    </main>
  )
}
