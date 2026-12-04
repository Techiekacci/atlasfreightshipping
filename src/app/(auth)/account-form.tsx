'use client'

import { useActionState, useEffect, useRef, type ReactNode } from 'react'
import type { FormState } from '../../lib/auth/fields'
import styles from './form.module.css'

type Props = {
  action: (state: FormState, form: FormData) => Promise<FormState>
  children: ReactNode
  submit: string
  confirmation?: { title: string; message: string; dismiss: string }
  help?: string
  buttonOutside?: boolean
}

export function AccountForm({ action, children, submit, confirmation, help, buttonOutside }: Props) {
  const [state, submitForm, pending] = useActionState(action, {})
  const dialog = useRef<HTMLDialogElement>(null)
  const button = <button className={styles.button} disabled={pending}>{pending ? 'Submitting…' : submit}</button>

  useEffect(() => {
    if (state.success && dialog.current && !dialog.current.open) dialog.current.showModal()
  }, [state])

  return (
    <>
      <form action={submitForm}>
        <div className={styles.card}>
          <div className={styles.grid}>{children}</div>
          {help && <p>{help}</p>}
          {state.error && <p role="alert" className={styles.error}>{state.error}</p>}
          {!buttonOutside && button}
        </div>
        {buttonOutside && button}
      </form>
      {confirmation && (
        <dialog ref={dialog} className={styles.dialog} aria-label={confirmation.title}>
          <h2>{confirmation.title}</h2>
          <p>{confirmation.message}</p>
          <form method="dialog">
            <button className={styles.button} autoFocus>{confirmation.dismiss}</button>
          </form>
        </dialog>
      )}
    </>
  )
}
