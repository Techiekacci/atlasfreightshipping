'use client'

import { useActionState, useRef } from 'react'
import { resolveAlert } from './actions'
import styles from './alerts.module.css'

export function ResolveButton({ id }: { id: string }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [state, action, pending] = useActionState(resolveAlert, {})

  return (
    <>
      <button type="button" className={styles.button} onClick={() => dialog.current?.showModal()}>Resolve</button>
      <dialog ref={dialog} className={styles.dialog} aria-label="Resolve alert">
        <h2>Resolve this alert?</h2>
        <p>The alert will move to Resolved and the action will be recorded in the audit log.</p>
        <form action={action} className={styles.actions}>
          <input type="hidden" name="id" value={id} />
          <button type="button" className={styles.button} disabled={pending} onClick={() => dialog.current?.close()}>Cancel</button>
          <button className={styles.button} disabled={pending}>{pending ? 'Resolving…' : 'Resolve alert'}</button>
          {state.error && <p role="alert">{state.error}</p>}
        </form>
      </dialog>
    </>
  )
}
