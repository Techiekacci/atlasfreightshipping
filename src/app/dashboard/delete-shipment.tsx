'use client'

import { useActionState, useEffect, useId, useRef } from 'react'
import styles from '../track/tracking.module.css'
import dashboard from './dashboard.module.css'
import { deleteShipment } from './actions'

export function DeleteShipment({ id, trackingNumber }: { id: string; trackingNumber: string }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const title = useId()
  const [state, action, pending] = useActionState(deleteShipment, {})

  useEffect(() => {
    if (state.success) dialog.current?.close()
  }, [state.success])

  return (
    <>
      <button type="button" className={`${styles.button} ${dashboard.deleteButton}`} aria-label="Delete shipment" title="Delete shipment" onClick={() => dialog.current?.showModal()}>
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 7h16m-10 4v6m4-6v6M9 7V4h6v3m3 0-1 13H7L6 7" />
        </svg>
        Delete
      </button>
      <dialog ref={dialog} className={styles.dialog} aria-labelledby={title} onCancel={event => { if (pending) event.preventDefault() }}>
        <h2 id={title}>Delete this shipment?</h2>
        <p>{trackingNumber} will be removed from your dashboard and public tracking. Your receipt and payment history will be kept.</p>
        <form action={action}>
          <input type="hidden" name="shipmentId" value={id} />
          {state.error && <p role="alert" className={styles.error}>{state.error}</p>}
          <div className={styles.actions}>
            <button type="button" className={styles.button} onClick={() => dialog.current?.close()} disabled={pending} autoFocus>Cancel</button>
            <button className={`${styles.button} ${dashboard.deleteButton}`} disabled={pending}>{pending ? 'Deleting…' : 'Delete shipment'}</button>
          </div>
        </form>
      </dialog>
    </>
  )
}
