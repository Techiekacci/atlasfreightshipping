'use client'

import { useActionState, useEffect, useRef, useState } from 'react'
import { stages, stageLabels, type ShipmentStage } from '../../lib/shipments/stages'
import styles from '../track/tracking.module.css'
import { updateShipment } from './actions'

export function UpdateShipment({ id, stage, currentLocation }: { id: string; stage: ShipmentStage; currentLocation: string }) {
  const dialog = useRef<HTMLDialogElement>(null)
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
      <dialog ref={dialog} aria-label="Update shipment" className={styles.dialog}>
        <h2>Update shipment</h2>
        <form className={styles.stack} action={action}>
          <input type="hidden" name="shipmentId" value={id} />
          <input type="hidden" name="expectedStage" value={stage} />
          <input type="hidden" name="expectedLocation" value={currentLocation} />
          <label>Move to stage
            <select name="stage" value={selected} onChange={event => select(event.target.value as ShipmentStage)}>
              {stage === 'in_transit' && <option value={stage}>In transit (edit location)</option>}
              <option value={nextStage}>{stageLabels[nextStage]}</option>
            </select>
          </label>
          {selected === 'in_transit' && (
            <label>Current location
              <input name="location" defaultValue={stage === 'in_transit' ? currentLocation : ''} placeholder="City or area" maxLength={120} required />
            </label>
          )}
          <label>Note (optional)<textarea name="note" rows={2} maxLength={500} /></label>
          {state.error && <p role="alert" className={styles.error}>{state.error}</p>}
          <div className={styles.actions}>
            <button type="button" className={styles.button} onClick={() => dialog.current?.close()} disabled={pending}>Cancel</button>
            <button className={`${styles.button} ${styles.primary}`} disabled={pending}>{pending ? 'Saving…' : 'Save update'}</button>
          </div>
        </form>
      </dialog>
    </>
  )
}
