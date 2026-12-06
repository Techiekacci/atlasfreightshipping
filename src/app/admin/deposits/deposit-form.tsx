'use client'

import Link from 'next/link'
import { useActionState, useEffect, useRef, useState, type FormEvent } from 'react'
import { naira } from '../../../lib/receipts/fields'
import auth from '../../(auth)/form.module.css'
import styles from '../../receipts/receipt.module.css'
import { creditAccount } from './actions'

type Recipient = { id: string; account_number: string; name: string; email: string }

export function DepositForm({ recipient, request }: { recipient: Recipient; request: string }) {
  const [state, action, pending] = useActionState(creditAccount, {})
  const [amount, setAmount] = useState('')
  const [reason, setReason] = useState('')
  const form = useRef<HTMLFormElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const confirmed = useRef(false)

  useEffect(() => {
    if (state.success || state.error) dialog.current?.close()
  }, [state])

  function review(event: FormEvent<HTMLFormElement>) {
    if (confirmed.current) {
      confirmed.current = false
      return
    }
    event.preventDefault()
    dialog.current?.showModal()
  }

  if (state.success) return (
    <section className={styles.card}>
      <p role="status">{naira.format(Number(amount))} credited to {recipient.name}.</p>
      <Link href="/admin/deposits">Make another deposit</Link>
    </section>
  )

  return (
    <form ref={form} action={action} onSubmit={review}>
      <input type="hidden" name="recipient" value={recipient.id} />
      <input type="hidden" name="request" value={request} />
      <section className={styles.card} aria-labelledby="deposit-details">
        <h2 id="deposit-details">Deposit details</h2>
        <p><strong>{recipient.name}</strong> · {recipient.account_number}</p>
        <p>{recipient.email}</p>
        <div className={styles.grid}>
          <label className={styles.wide}>Amount (₦)
            <input name="amount" type="number" value={amount} onChange={event => setAmount(event.target.value)}
              min="0.01" max="999999999999.99" step=".01" required />
          </label>
          <label className={styles.wide}>Reason
            <textarea name="reason" value={reason} onChange={event => setReason(event.target.value)} rows={2} maxLength={500} required />
          </label>
          {Number(amount) >= 100_000 && (
            <label className={styles.wide}>Admin password
              <input name="adminPassword" type="password" autoComplete="current-password" required />
            </label>
          )}
        </div>
      </section>
      {state.error && <p role="alert" className={styles.error}>{state.error}</p>}
      <button className={`${styles.button} ${styles.primary}`} disabled={pending}>Review deposit</button>
      <dialog ref={dialog} className={auth.dialog} aria-label="Confirm deposit"
        onCancel={event => { if (pending) event.preventDefault() }}>
        <h2>Confirm deposit</h2>
        <p>Credit {naira.format(Number(amount))} to {recipient.name} ({recipient.account_number})?</p>
        <button className={styles.outline} type="button" disabled={pending} autoFocus onClick={() => dialog.current?.close()}>Cancel</button>{' '}
        <button className={styles.button} type="button" disabled={pending} onClick={() => {
          confirmed.current = true
          form.current?.requestSubmit()
          confirmed.current = false
        }}>{pending ? 'Crediting…' : 'Confirm deposit'}</button>
      </dialog>
    </form>
  )
}
