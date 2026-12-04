import styles from './tracking.module.css'

export function TrackingSearch({ number = '' }: { number?: string }) {
  return (
    <form className={`${styles.card} ${styles.stack} ${styles.noPrint}`} method="get" action="/track">
      <label>Tracking number
        <input name="number" defaultValue={number} placeholder="AFS-8K2M4Q9X" maxLength={12} autoCapitalize="characters" required />
      </label>
      <button className={`${styles.button} ${styles.primary}`}>Track shipment</button>
    </form>
  )
}
