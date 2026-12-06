import { BrandLoader } from '../brand-loader'
import styles from '../track/tracking.module.css'
import dashboard from './dashboard.module.css'

export default function LoadingDashboard() {
  return (
    <main className={`${styles.screen} ${dashboard.screen}`} aria-busy="true">
      <h1>Dashboard</h1>
      <BrandLoader label="Loading your shipments…" />
    </main>
  )
}
