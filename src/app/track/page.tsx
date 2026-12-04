import { redirect } from 'next/navigation'
import { trackingPattern } from '../../lib/shipments/stages'
import { TrackingSearch } from './search'
import styles from './tracking.module.css'

export default async function TrackSearchPage({ searchParams }: { searchParams: Promise<{ number?: string | string[] }> }) {
  const { number } = await searchParams
  const query = typeof number === 'string' ? number.trim().toUpperCase() : ''
  if (trackingPattern.test(query)) redirect(`/track/${query}`)

  return (
    <main className={styles.screen}>
      <header className={styles.center}>
        <h1>Track your shipment</h1>
        <p>Enter a tracking number or scan the QR code on your ticket.</p>
      </header>
      <TrackingSearch number={query.slice(0, 12)} />
      {number && <p role="alert" className={styles.error}>Enter a tracking number in the format AFS-8K2M4Q9X.</p>}
    </main>
  )
}
