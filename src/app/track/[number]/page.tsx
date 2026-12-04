import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { getPublicTracking } from '../../../lib/shipments/data'
import { shipmentDate, stageLabels, stages, trackingPattern } from '../../../lib/shipments/stages'
import { TrackingSearch } from '../search'
import styles from '../tracking.module.css'

export const metadata: Metadata = { robots: { index: false } }

export default async function TrackingPage({ params }: { params: Promise<{ number: string }> }) {
  const { number } = await params
  const trackingNumber = number.toUpperCase()
  if (!trackingPattern.test(trackingNumber)) notFound()
  if (number !== trackingNumber) redirect(`/track/${trackingNumber}`)
  const shipment = await getPublicTracking(trackingNumber)
  if (!shipment) notFound()

  const stageIndex = stages.indexOf(shipment.status)
  const eta = shipment.eta ? shipmentDate(shipment.eta) : 'To be confirmed'
  const lastUpdate = shipment.updates[0]?.created_at

  return (
    <main className={styles.screen}>
      <header className={`${styles.center} ${styles.noPrint}`}>
        <h1>Track your shipment</h1>
        <p>Enter a tracking number or scan the QR code on your ticket.</p>
      </header>
      <TrackingSearch number={trackingNumber} />
      <section className={styles.card} aria-label="Shipment summary">
        <div className={styles.actions}>
          <h2>{shipment.tracking_number}</h2>
          <span className={`${styles.tag} ${styles[shipment.status]}`}>{stageLabels[shipment.status]}</span>
        </div>
        <span className={styles.muted}>Shipment created {shipmentDate(shipment.created_at)}</span>
      </section>
      <section className={styles.card}>
        <h2>Delivery progress</h2>
        <p className={styles.muted}>Estimated delivery {eta}</p>
        <progress className={styles.progress} max={stages.length - 1} value={stageIndex} aria-label="Delivery progress" />
        <ol className={styles.steps}>
          {stages.map((stage, index) => (
            <li key={stage} aria-current={index === stageIndex ? 'step' : undefined} className={index > stageIndex ? styles.muted : undefined}>
              <span aria-hidden="true">{index <= stageIndex ? '✓' : '•'}</span>{stageLabels[stage]}
            </li>
          ))}
        </ol>
      </section>
      <section className={styles.card}>
        <h2>Timeline</h2>
        <ol className={styles.timeline}>
          {shipment.updates.map((update, index) => (
            <li key={`${update.created_at}-${index}`}>
              <strong>{stageLabels[update.stage]}</strong>{index === 0 && <small> · Current</small>}
              <div>{update.location}</div>
              <time dateTime={update.created_at}>{shipmentDate(update.created_at, true)}</time>
            </li>
          ))}
        </ol>
      </section>
      <section className={styles.card}>
        <h2>Tracking information</h2>
        <dl className={styles.values}>
          <div><dt>Current location</dt><dd>{shipment.current_location}</dd></div>
          <div><dt>Status</dt><dd>{stageLabels[shipment.status]}</dd></div>
          <div><dt>Last update</dt><dd>{lastUpdate ? shipmentDate(lastUpdate, true) : '—'}</dd></div>
          <div><dt>Estimated delivery</dt><dd>{eta}</dd></div>
        </dl>
      </section>
      <section className={styles.card}>
        <h2>Package</h2>
        {shipment.photo_path && <Image className={styles.photo} src={`/track/${trackingNumber}/photo`} width={640} height={320} alt="Package photo" unoptimized />}
        <dl className={styles.values}>
          <div><dt>Description</dt><dd>{shipment.description}</dd></div>
          <div><dt>Weight</dt><dd>{shipment.weight} kg</dd></div>
        </dl>
      </section>
      <div className={styles.columns}>
        <section className={styles.card}><h2>Route</h2><p><b>{shipment.origin}</b> to <b>{shipment.destination}</b></p></section>
        <section className={styles.card}><h2>Receiver</h2><p>{shipment.receiver}</p></section>
      </div>
      <section className={`${styles.card} ${styles.center} ${styles.noPrint}`}>
        <h2>Need help with this shipment?</h2>
        <Link className={styles.button} href="/signup">Contact support</Link>
      </section>
    </main>
  )
}
