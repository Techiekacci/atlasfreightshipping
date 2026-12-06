import Form from 'next/form'
import styles from './tracking.module.css'

export function TrackingSearch({ number = '' }: { number?: string }) {
  return (
    <Form className={`${styles.card} ${styles.stack} ${styles.noPrint}`} action="/track">
      <label>Tracking number
        <input name="number" defaultValue={number} placeholder="AFS-8K2M4Q9X" maxLength={12} autoCapitalize="characters" required />
      </label>
      <button className={`${styles.button} ${styles.primary}`}>Track shipment</button>
    </Form>
  )
}
