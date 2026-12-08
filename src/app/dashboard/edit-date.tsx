'use client'

import { useActionState, useEffect, useId, useRef } from 'react'
import styles from '../track/tracking.module.css'
import { editShipmentDates } from './actions'

export function EditDate({ id, trackingNumber, createdAt, eta }: {
  id: string
  trackingNumber: string
  createdAt?: string | null
  eta?: string | null
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const [state, action, pending] = useActionState(editShipmentDates, {})

  useEffect(() => {
    if (state.success) dialog.current?.close()
  }, [state])

  return (
    <>
      <button type="button" className={styles.button} onClick={() => dialog.current?.showModal()}>
        Edit Date
      </button>
      <dialog ref={dialog} className={`${styles.dialog} ${styles.updateDialog}`} aria-labelledby={titleId}>
        <header className={styles.updateDialogHeader}>
          <div>
            <h2 id={titleId}>Edit dates</h2>
            <p>{trackingNumber}</p>
          </div>
          <button type="button" className={styles.updateDialogClose} onClick={() => dialog.current?.close()} aria-label="Close" disabled={pending}>×</button>
        </header>
        <form action={action} className={styles.stack}>
          <input type="hidden" name="shipmentId" value={id} />
          <label>Shipment date
            <input name="createdDate" type="date" defaultValue={createdAt ? createdAt.slice(0, 10) : ''} />
          </label>
          <label>Arrival date
            <input name="arrivalDate" type="date" defaultValue={eta ? eta.slice(0, 10) : ''} />
          </label>
          {state.error && <p className={styles.error} role="alert">{state.error}</p>}
          <div className={styles.updateDialogActions}>
            <button type="button" className={styles.button} onClick={() => dialog.current?.close()} disabled={pending}>Cancel</button>
            <button type="submit" className={`${styles.button} ${styles.primary}`} disabled={pending}>{pending ? 'Saving…' : 'Save dates'}</button>
          </div>
        </form>
      </dialog>
    </>
  )
}
