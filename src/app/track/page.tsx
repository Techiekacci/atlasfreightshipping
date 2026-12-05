import Link from 'next/link'
import { redirect } from 'next/navigation'
import { trackingPattern } from '../../lib/shipments/stages'
import { TrackingSearch } from './search'
import styles from './tracking.module.css'

export default async function TrackSearchPage({ searchParams }: { searchParams: Promise<{ number?: string | string[] }> }) {
  const { number } = await searchParams
  const query = typeof number === 'string' ? number.trim().toUpperCase() : ''
  if (trackingPattern.test(query)) redirect(`/track/${query}`)

  return (
    <main className={`${styles.screen} ${styles.lookup}`}>
      <header className={styles.lookupHero}>
        <div className={styles.lookupIntro}>
          <Link href="/" className={styles.lookupHome}>← AtlasFreightShipping</Link>
          <h1>Track your shipment</h1>
          <p>Enter the tracking number on your ticket to see the latest shipment update.</p>
        </div>
      </header>
      <div className={styles.lookupContent}>
        <TrackingSearch number={query.slice(0, 12)} />
        {number && <p role="alert" className={styles.error}>Enter a tracking number in the format AFS-8K2M4Q9X.</p>}
        <p className={styles.lookupHint}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M3 8V3h5m8 0h5v5m0 8v5h-5m-8 0H3v-5M8 8h3v3H8zm5 5h3v3h-3m3-8h-2v2m-6 6v-2" />
          </svg>
          You can also scan the QR code on your ticket with your phone’s camera.
        </p>
      </div>
    </main>
  )
}
