import { BrandLoader } from '../../brand-loader'
import styles from '../receipt.module.css'

export default function LoadingReceipt() {
  return (
    <main className={styles.screen} aria-busy="true">
      <h1>New receipt</h1>
      <BrandLoader label="Loading shipment form…" />
    </main>
  )
}
