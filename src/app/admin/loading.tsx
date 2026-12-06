import { BrandLoader } from '../brand-loader'
import styles from './overview/overview.module.css'

export default function LoadingAdminPage() {
  return (
    <main className={`${styles.shell} ${styles.loading}`} aria-busy="true">
      <BrandLoader label="Loading…" />
    </main>
  )
}
