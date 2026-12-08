'use client'

import { useActionState, useEffect, useId, useRef, useState } from 'react'
import { stages, stageLabels, type ShipmentStage } from '../../lib/shipments/stages'
import styles from '../track/tracking.module.css'
import { updateShipment } from './actions'

export function UpdateShipment({ id, trackingNumber, stage, currentLocation, publicUpdate, publicDescription, eta }: {
  id: string
  trackingNumber: string
  stage: ShipmentStage
  currentLocation: string
  publicUpdate: string
  publicDescription: string
  eta?: string | null
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const [state, action, pending] = useActionState(updateShipment, {})
  const nextStage = stages[stages.indexOf(stage) + 1]
  const [selected, select] = useState(stage === 'in_transit' ? stage : nextStage)

  useEffect(() => {
    if (state.success) dialog.current?.close()
  }, [state])

  if (!nextStage) return <button className={styles.button} disabled>Locked</button>

  function open() {
    select(stage === 'in_transit' ? stage : nextStage)
    dialog.current?.showModal()
  }

  return (
    <>
      <button type="button" className={styles.button} onClick={open}>Update</button>
      <dialog ref={dialog} aria-labelledby={titleId} className={`${styles.dialog} ${styles.updateDialog}`}>
        <header className={styles.updateDialogHeader}>
          <div>
            <h2 id={titleId}>Update shipment</h2>
            <p>{trackingNumber}</p>
          </div>
          <button type="button" className={styles.updateDialogClose} onClick={() => dialog.current?.close()} aria-label="Close" disabled={pending}>×</button>
        </header>
        <form className={styles.stack} action={action}>
          <input type="hidden" name="shipmentId" value={id} />
          <input type="hidden" name="expectedStage" value={stage} />
          <input type="hidden" name="expectedLocation" value={currentLocation} />
          <input type="hidden" name="expectedPublicUpdate" value={publicUpdate} />
          <input type="hidden" name="expectedPublicDescription" value={publicDescription} />
          <label>Move to stage
            <select name="stage" value={selected} onChange={event => select(event.target.value as ShipmentStage)}>
              {stage === 'in_transit' && <option value={stage}>In transit (edit update)</option>}
              <option value={nextStage}>{stageLabels[nextStage]}</option>
            </select>
          </label>
          <label>Arrival date (optional)
            <input name="arrivalDate" type="date" defaultValue={eta ? eta.slice(0, 10) : ''} />
          </label>
          {selected === 'in_transit' && (
            <>
              <label>Public update title
                <input name="publicUpdate" defaultValue={publicUpdate} placeholder="Shipment on the move" maxLength={120} />
              </label>
              <label>Public update description
                <textarea name="publicDescription" defaultValue={publicDescription} placeholder="The package travels toward its destination." rows={2} maxLength={300} />
              </label>
              <label>Location
                <input name="location" defaultValue={stage === 'in_transit' ? currentLocation : ''} placeholder="City or area" maxLength={120} required />
              </label>
            </>
          )}
          {selected !== 'in_transit' && <details className={styles.updatePrivateNote}>
            <summary>Private note (optional)</summary>
            <textarea name="note" aria-label="Private note" rows={2} maxLength={500} />
          </details>}
          <p className={styles.updateTimestamp}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7v5l3 2" />
            </svg>
            Date and time are recorded when you save.
          </p>
          {state.error && <p role="alert" className={styles.error}>{state.error}</p>}
          <div className={styles.updateDialogActions}>
            <button type="button" className={styles.button} onClick={() => dialog.current?.close()} disabled={pending}>Cancel</button>
            <button className={`${styles.button} ${styles.primary}`} disabled={pending}>{pending ? 'Saving…' : 'Save update'}</button>
          </div>
        </form>
      </dialog>
    </>
  )
}
