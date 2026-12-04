'use client'

import { useRouter } from 'next/navigation'
import { useRef, useState, type FormEvent } from 'react'
import { maxPhotoBytes, naira, photoTypes, receiptTextLimits } from '../../../lib/receipts/fields'
import styles from '../receipt.module.css'

export function ReceiptForm({ submissionId, balance, fee }: { submissionId: string; balance: number; fee: number }) {
  const router = useRouter()
  const submitting = useRef(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const hasFunds = balance >= fee

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting.current || !hasFunds) return
    setError('')
    const form = new FormData(event.currentTarget)
    const photo = form.get('photo')
    if (photo instanceof File && photo.size > maxPhotoBytes) {
      setError('The package photo must be 3 MB or smaller.')
      return
    }

    submitting.current = true
    setPending(true)
    try {
      const response = await fetch('/receipts/submit', { method: 'POST', body: form })
      const result = await response.json()
      if (response.ok && typeof result.ticketUrl === 'string' && result.ticketUrl.startsWith('/ticket/')) {
        router.push(result.ticketUrl)
        return
      }
      setError(result.error || 'The receipt could not be saved. Try submitting this form again.')
    } catch {
      setError('Could not confirm the receipt. Retry this form to check without paying twice.')
    }
    submitting.current = false
    setPending(false)
  }

  return (
    <form action="/receipts/submit" method="post" encType="multipart/form-data" onSubmit={submit}>
      <input type="hidden" name="submissionId" value={submissionId} />
      <input type="hidden" name="fee" value={fee} />
      <section className={styles.card} aria-labelledby="sender-heading">
        <h2 id="sender-heading">Sender</h2>
        <div className={styles.grid}>
          <label>Full name<input name="senderName" placeholder="Sender name" maxLength={receiptTextLimits.senderName} required /></label>
          <label>Phone<input name="senderPhone" type="tel" placeholder="+234" maxLength={receiptTextLimits.senderPhone} required /></label>
          <label className={styles.wide}>Address<input name="senderAddress" placeholder="Street, city, state" maxLength={receiptTextLimits.senderAddress} required /></label>
        </div>
      </section>
      <section className={styles.card} aria-labelledby="receiver-heading">
        <h2 id="receiver-heading">Receiver</h2>
        <div className={styles.grid}>
          <label>Full name<input name="receiverName" placeholder="Receiver name" maxLength={receiptTextLimits.receiverName} required /></label>
          <label>Phone<input name="receiverPhone" type="tel" placeholder="+234" maxLength={receiptTextLimits.receiverPhone} required /></label>
          <label className={styles.wide}>Address<input name="receiverAddress" placeholder="Street, city, state" maxLength={receiptTextLimits.receiverAddress} required /></label>
        </div>
      </section>
      <section className={styles.card} aria-labelledby="package-heading">
        <h2 id="package-heading">Package</h2>
        <div className={styles.grid}>
          <label className={styles.wide}>Items description<textarea name="items" rows={2} placeholder="What is inside?" maxLength={receiptTextLimits.items} required /></label>
          <label>Weight (kg)<input name="weight" type="number" min=".001" max="99999999.999" step=".001" required /></label>
          <label>Declared value (₦)<input name="declaredValue" type="number" min="0" max="999999999999.99" step=".01" defaultValue="0" required /></label>
          <label>Origin<input name="origin" placeholder="Lagos" maxLength={receiptTextLimits.origin} required /></label>
          <label>Destination<input name="destination" placeholder="Abuja" maxLength={receiptTextLimits.destination} required /></label>
          <label className={styles.wide}>Package photo (optional)
            <input name="photo" type="file" accept={photoTypes.join(',')} />
            <span className={styles.hint}>JPEG, PNG, or WebP, up to 3 MB.</span>
          </label>
        </div>
      </section>
      <section className={styles.card} aria-labelledby="fee-heading">
        <h2 id="fee-heading">Fee</h2>
        <dl className={`${styles.grid} ${styles.values} ${styles.fees}`}>
          <div><dt>Shipping fee</dt><dd>{naira.format(fee)}</dd></div>
          <div><dt>Your balance</dt><dd>{naira.format(balance)}</dd></div>
          <div><dt>Balance after</dt><dd>{hasFunds ? naira.format(balance - fee) : 'Insufficient balance'}</dd></div>
        </dl>
      </section>
      {error && <p className={styles.error} role="alert">{error}</p>}
      <button className={`${styles.button} ${styles.primary}`} disabled={pending || !hasFunds}>
        {pending ? 'Saving receipt…' : `Submit and pay ${naira.format(fee)} from balance`}
      </button>
    </form>
  )
}
