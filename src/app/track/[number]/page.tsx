import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { getPublicShipmentParties, getPublicTracking } from '../../../lib/shipments/data'
import { shipmentDate, stageLabels, stages, trackingPattern } from '../../../lib/shipments/stages'
import { PrintButton } from '../../ticket/[id]/print-button'
import { TrackingShell } from '../tracking-shell'
import styles from '../tracking.module.css'

export const metadata: Metadata = { robots: { index: false } }

const stageDescriptions = {
  pending: 'The shipment has been registered for pickup.',
  picked_up: 'The carrier collects the package from the sender.',
  in_transit: 'The package travels toward its destination.',
  out_for_delivery: 'The carrier takes the package on its final delivery route.',
  delivered: 'The carrier hands the package over at its destination.',
} satisfies Record<(typeof stages)[number], string>

export default async function TrackingPage({ params }: { params: Promise<{ number: string }> }) {
  const { number } = await params
  const trackingNumber = number.toUpperCase()
  if (!trackingPattern.test(trackingNumber)) notFound()
  if (number !== trackingNumber) redirect(`/track/${trackingNumber}`)
  const [shipment, parties] = await Promise.all([
    getPublicTracking(trackingNumber),
    getPublicShipmentParties(trackingNumber),
  ])
  if (!shipment || !parties) notFound()
  const isLogistics = parties.service === 'logistics'

  const stageIndex = stages.indexOf(shipment.status)
  const eta = shipment.eta
  const lastUpdate = shipment.updates[0]?.created_at
  const history = shipment.updates.toReversed()

  return (
    <TrackingShell result={{ number: shipment.tracking_number, createdAt: shipment.created_at, isLogistics }}>
      <div className={styles.trackingScreen}>
        <section className={styles.card} aria-labelledby="shipment-details">
          <h2 id="shipment-details">{isLogistics ? 'Logistics details' : 'Shipment details'}</h2>
          <dl className={styles.shipmentParties}>
            <div>
              <dt>Sender</dt>
              <dd>
                <strong>{parties.sender_name}</strong>
                <span>{parties.sender_address}</span>
              </dd>
            </div>
            <div>
              <dt>Recipient</dt>
              <dd>
                <strong>{parties.receiver_name}</strong>
                <span>{parties.receiver_address}</span>
              </dd>
            </div>
            {eta && (
              <div>
                <dt>Arrival date</dt>
                <dd>
                  <strong><time dateTime={eta}>{shipmentDate(eta)}</time></strong>
                </dd>
              </div>
            )}
          </dl>
        </section>
        <section className={styles.card}>
          <div className={`${styles.row} ${styles.resultProgressHeading}`}>
            <h2>Delivery progress</h2>
            <div className={styles.noPrint}><PrintButton /></div>
          </div>
          {eta && (
            <dl className={styles.eta}>
              <dt>Estimated delivery</dt>
              <dd><time dateTime={eta}>{shipmentDate(eta)}</time></dd>
            </dl>
          )}
          <ol className={styles.steps} aria-label="Delivery stages">
            {stages.map((stage, index) => {
              const date = history.find(update => update.stage === stage)?.created_at
              return (
                <li key={stage} aria-current={index === stageIndex ? 'step' : undefined}
                  data-reached={index <= stageIndex} data-connected={index < stageIndex}>
                  <span aria-hidden="true">{index <= stageIndex ? '✓' : '•'}</span>
                  {stageLabels[stage]}
                  {date && <time dateTime={date}>{shipmentDate(date)}</time>}
                </li>
              )
            })}
          </ol>
        </section>
        <section className={styles.card}>
          <h2>{isLogistics ? 'Logistics timeline' : 'Shipment timeline'}</h2>
          <ol className={styles.timeline}>
            {stages.map((stage, index) => {
              const current = index === stageIndex
              const upcoming = index > stageIndex
              const completed = index < stageIndex || stage === 'delivered' && current
              const updates = history.filter(update => update.stage === stage)
              const latest = updates.at(-1)
              const title = latest?.public_update || (current && stage === 'in_transit' ? 'Shipment on the move' : stageLabels[stage])

              return (
                <li key={stage} data-completed={completed} data-upcoming={upcoming}
                  aria-current={current ? 'step' : undefined}>
                  <span className={styles.timelineMarker} aria-hidden="true">{completed ? '✓' : ''}</span>
                  <div className={styles.timelineRow}>
                    <div className={styles.timelineEntry}>
                      <div className={styles.timelineTitle}>
                        <strong>{title}</strong>
                        {upcoming && <span className={`${styles.tag} ${styles.pending}`}>Pending</span>}
                        {(current || title !== stageLabels[stage]) && (
                          <span className={`${styles.tag} ${current && stage === 'in_transit' ? styles.picked_up : styles[stage]}`}>{current && stage !== 'in_transit' ? 'Current Status' : stageLabels[stage]}</span>
                        )}
                      </div>
                      {current && <p className={styles.stageDescription}>{latest?.public_update_description || stageDescriptions[stage]}</p>}
                      {!upcoming && latest && (
                        <p className={`${styles.muted} ${styles.timelineLocation}`}>
                          {current && stage === 'in_transit' && 'Location: '}
                          {latest.location} · <time dateTime={latest.created_at}>{shipmentDate(latest.created_at, true)}</time>
                        </p>
                      )}
                      {upcoming && stage === 'delivered' && eta && <small>Estimated <time dateTime={eta}>{shipmentDate(eta)}</time></small>}
                    </div>
                    {updates.length > 1 && (
                      <details className={styles.timelineHistory}>
                        <summary>Earlier updates</summary>
                        <ul>
                          {updates.slice(0, -1).map((update, updateIndex) => (
                            <li key={`${update.created_at}-${updateIndex}`}>
                              {update.public_update && <><strong>{update.public_update}</strong><br /></>}
                              {update.public_update_description && <>{update.public_update_description}<br /></>}
                              {update.location} · <time dateTime={update.created_at}>{shipmentDate(update.created_at, true)}</time>
                            </li>
                          ))}
                        </ul>
                      </details>
                    )}
                  </div>
                </li>
              )
            })}
          </ol>
        </section>
        <section className={styles.card}>
          <h2>Tracking information</h2>
          <dl className={styles.values}>
            <div><dt>Current location</dt><dd>{shipment.current_location}</dd></div>
            <div><dt>Status</dt><dd>{stageLabels[shipment.status]}</dd></div>
            <div><dt>Last update</dt><dd>{lastUpdate ? shipmentDate(lastUpdate, true) : '—'}</dd></div>
            {eta && <div><dt>Estimated delivery</dt><dd><time dateTime={eta}>{shipmentDate(eta)}</time></dd></div>}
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
        <section className={`${styles.card} ${styles.center} ${styles.noPrint}`}>
          <h2>Need help with this shipment?</h2>
          <div className={styles.resultActions}>
            <Link className={styles.button} href="/signup">Contact support</Link>
            <Link href="/track">Track another shipment</Link>
          </div>
        </section>
      </div>
    </TrackingShell>
  )
}
