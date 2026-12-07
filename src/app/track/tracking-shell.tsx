import type { ReactNode } from 'react'
import Link from 'next/link'
import { TrackingSearch } from './search'
import styles from './tracking.module.css'

const creationDate = new Intl.DateTimeFormat('en-NG', { dateStyle: 'long', timeZone: 'Africa/Lagos' })

export function TrackingShell({ number, error, result, children }: {
  number?: string
  error?: string
  result?: { number: string; createdAt: string; isLogistics: boolean }
  children?: ReactNode
}) {
  return (
    <main className={`${styles.screen} ${styles.lookup}`}>
      <header className={`${styles.lookupHero} ${result ? styles.resultHero : styles.noPrint}`}>
        <div className={styles.lookupIntro}>
          <nav className={`${styles.lookupNav} ${styles.noPrint}`} aria-label="Site navigation">
            <Link href="/" className={styles.lookupNavButton} aria-label="Back to home">
              <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M19 12H5m7-7-7 7 7 7" />
              </svg>
            </Link>
            <Link href="/" className={styles.lookupBrand}>
              <svg width="23" height="23" viewBox="0 0 24 24" fill="none" strokeLinecap="round" aria-hidden="true">
                <path d="M5 4V13C5 16.866 8.13401 20 12 20C15.866 20 19 16.866 19 13V4" stroke="currentColor" strokeWidth="2.8" />
                <path d="M9.5 4V12.5C9.5 13.8807 10.6193 15 12 15C13.3807 15 14.5 13.8807 14.5 12.5V4" stroke="#f6c945" strokeWidth="2.2" />
              </svg>
              <span>AtlasFreightShipping</span>
            </Link>
            <button type="button" className={styles.lookupNavButton} popoverTarget="tracking-navigation" aria-label="Site menu">
              <svg className={styles.lookupMenuIcon} width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                <path d="M4 6h16M4 12h16M4 18h16" />
              </svg>
              <svg className={styles.lookupCloseIcon} width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                <path d="m6 6 12 12M18 6 6 18" />
              </svg>
            </button>
            <div id="tracking-navigation" className={styles.lookupMenu} popover="auto">
              <ul>
                <li><Link href="/">Home</Link></li>
                <li>{result ? <Link href="/track">Track a shipment</Link> : (
                  <button type="button" popoverTarget="tracking-navigation" popoverTargetAction="hide" aria-current="page">Track a shipment</button>
                )}</li>
                <li><Link href="/#services">Services</Link></li>
                <li><Link href="/#testimonials">Customer reviews</Link></li>
                <li><Link href="/login">Log in</Link></li>
              </ul>
            </div>
          </nav>
          {result ? (
            <>
              <h1>{result.number}</h1>
              <p>{result.isLogistics ? 'Logistics created' : 'Shipment created'} <time dateTime={result.createdAt}>{creationDate.format(new Date(result.createdAt))}</time></p>
            </>
          ) : (
            <>
              <h1>Track your shipment</h1>
              <p>Enter the tracking number on your ticket to see the latest shipment update.</p>
            </>
          )}
        </div>
      </header>
      {!result && (
        <div className={`${styles.lookupContent} ${styles.noPrint}`}>
          <TrackingSearch number={number} />
          {error && <p role="alert" className={styles.error}>{error}</p>}
          <p className={styles.lookupHint}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M3 8V3h5m8 0h5v5m0 8v5h-5m-8 0H3v-5M8 8h3v3H8zm5 5h3v3h-3m3-8h-2v2m-6 6v-2" />
            </svg>
            You can also scan the QR code on your ticket with your phone’s camera.
          </p>
        </div>
      )}
      {children && <div className={styles.lookupResults}>{children}</div>}
    </main>
  )
}
