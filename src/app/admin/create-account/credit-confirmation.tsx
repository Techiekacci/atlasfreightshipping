'use client'

import { useRef, useState, type FormEvent, type ReactNode } from 'react'
import styles from '../../(auth)/form.module.css'

const naira = new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN' })

export function CreditConfirmation({ children }: { children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const activeForm = useRef<HTMLFormElement>(null)
  const [amount, setAmount] = useState('')

  function confirmBeforeSubmit(event: FormEvent<HTMLDivElement>) {
    const form = event.target
    if (!(form instanceof HTMLFormElement)) return
    const balance = form.elements.namedItem('balance')
    const confirmed = form.elements.namedItem('confirmedBalance')
    if (!(balance instanceof HTMLInputElement) || !(confirmed instanceof HTMLInputElement)) return
    if (Number(balance.value) <= 0 || confirmed.value === balance.value) return

    event.preventDefault()
    event.stopPropagation()
    activeForm.current = form
    setAmount(balance.value)
    dialog.current?.showModal()
  }

  function submitConfirmedCredit() {
    const form = activeForm.current
    if (!form) return
    const confirmed = form.elements.namedItem('confirmedBalance')
    if (!(confirmed instanceof HTMLInputElement)) return
    confirmed.value = amount
    dialog.current?.close()
    form.requestSubmit()
    confirmed.value = ''
  }

  return (
    <>
      <div onSubmitCapture={confirmBeforeSubmit}>{children}</div>
      <dialog aria-labelledby="confirm-starting-credit" ref={dialog} className={styles.dialog}>
        <h2 id="confirm-starting-credit">Confirm starting credit</h2>
        <p>Credit {naira.format(Number(amount))} to this account?</p>
        <button type="button" className={styles.button} onClick={() => dialog.current?.close()}>Cancel</button>
        <button type="button" className={styles.button} onClick={submitConfirmedCredit}>Confirm credit</button>
      </dialog>
    </>
  )
}
