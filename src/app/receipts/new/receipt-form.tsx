'use client'

import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { naira, photoTypes, receiptTextLimits, type ShipmentService } from '../../../lib/receipts/fields'
import { preparePackagePhoto } from '../../../lib/receipts/prepare-photo'
import styles from '../receipt.module.css'
import photoStyles from './package-photo.module.css'

export function ReceiptForm({ submissionId, balance, fee, complimentary, service }: {
  submissionId: string
  balance: number
  fee: number
  complimentary: boolean
  service: ShipmentService
}) {
  const router = useRouter()
  const submitting = useRef(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const [preparing, setPreparing] = useState(false)
  const [photoError, setPhotoError] = useState('')
  const [photo, setPhoto] = useState<{ file: File; preview: string }>()
  const [preparingPreview, setPreparingPreview] = useState<string>()
  const hasFunds = complimentary || balance >= fee
  const preview = preparingPreview ?? photo?.preview

  useEffect(() => {
    const preview = photo?.preview
    return () => { if (preview) URL.revokeObjectURL(preview) }
  }, [photo])

  useEffect(() => {
    return () => { if (preparingPreview) URL.revokeObjectURL(preparingPreview) }
  }, [preparingPreview])

  async function choosePhoto(file: File) {
    setPreparing(true)
    setPhotoError('')
    if (photoTypes.includes(file.type)) setPreparingPreview(URL.createObjectURL(file))
    try {
      const prepared = await preparePackagePhoto(file)
      setPhoto({ file: prepared, preview: URL.createObjectURL(prepared) })
    } catch (error) {
      setPhotoError(error instanceof Error ? error.message : 'This photo could not be prepared.')
    } finally {
      setPreparingPreview(undefined)
      setPreparing(false)
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting.current || preparing || !hasFunds) return
    setError('')
    const form = new FormData(event.currentTarget)
    if (photo) form.set('photo', photo.file)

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
      <input type="hidden" name="service" value={service} />
      <section className={styles.card} aria-labelledby="sender-heading">
        <h2 id="sender-heading">Sender</h2>
        <div className={styles.grid}>
          <label>Full name<input name="senderName" placeholder="Sender name" maxLength={receiptTextLimits.senderName} required /></label>
          <label>Phone<input name="senderPhone" type="tel" placeholder="+234" maxLength={receiptTextLimits.senderPhone} required /></label>
          <label className={styles.wide}>Address<input name="senderAddress" placeholder="Street, city, state" maxLength={receiptTextLimits.senderAddress} required /></label>
        </div>
      </section>
      <section className={styles.card} aria-labelledby="receiver-heading">
        <h2 id="receiver-heading">Recipient</h2>
        <div className={styles.grid}>
          <label>Full name<input name="receiverName" placeholder="Recipient name" maxLength={receiptTextLimits.receiverName} required /></label>
          <label>Phone<input name="receiverPhone" type="tel" placeholder="+234" maxLength={receiptTextLimits.receiverPhone} required /></label>
          <label className={styles.wide}>Address<input name="receiverAddress" placeholder="Street, city, state" maxLength={receiptTextLimits.receiverAddress} required /></label>
        </div>
      </section>
      <section className={styles.card} aria-labelledby="package-heading">
        <h2 id="package-heading">Package</h2>
        <div className={styles.grid}>
          <label className={styles.wide}>Items description<textarea name="items" rows={2} placeholder="What is inside?" maxLength={receiptTextLimits.items} required /></label>
          <label>Weight (kg)<input name="weight" type="number" min=".001" max="99999999.999" step=".001" required /></label>
          <label>Shipment date<input name="createdDate" type="date" defaultValue={new Date().toISOString().slice(0, 10)} /></label>
          <label>Arrival date (optional)<input name="arrivalDate" type="date" /></label>
          <div className={`${styles.wide} ${photoStyles.picker}`}>
            <span className={photoStyles.heading}>Package photo (optional)</span>
            {preview && <Image src={preview} alt="Selected package photo" width={240} height={160} className={photoStyles.preview} unoptimized />}
            <div className={photoStyles.controls}>
              <div>
                <div role="status">{preparing ? 'Preparing photo…' : photo ? 'Ready to upload' : ''}</div>
                <label className={`${styles.outline} ${photoStyles.choose}`}>
                  {photo ? 'Change photo' : 'Choose photo'}
                  <input type="file" accept={photoTypes.join(',')} disabled={preparing || pending} onChange={event => {
                    const file = event.currentTarget.files?.[0]
                    event.currentTarget.value = ''
                    if (file) void choosePhoto(file)
                  }} />
                </label>
              </div>
            </div>
            {!photo && <span className={styles.hint}>JPG, PNG, or WebP. Larger photos shrink automatically.</span>}
            {photoError && <p className={styles.error} role="alert">{photoError}</p>}
          </div>
        </div>
      </section>
      <section className={styles.card} aria-labelledby="fee-heading">
        <h2 id="fee-heading">Fee</h2>
        <dl className={`${styles.grid} ${styles.values} ${styles.fees}`}>
          <div><dt>Shipping fee</dt><dd>{complimentary ? 'Free' : naira.format(fee)}</dd></div>
          {!complimentary && <>
            <div><dt>Your balance</dt><dd>{naira.format(balance)}</dd></div>
            <div><dt>Balance after</dt><dd>{hasFunds ? naira.format(balance - fee) : 'Insufficient balance'}</dd></div>
          </>}
        </dl>
      </section>
      {error && <p className={styles.error} role="alert">{error}</p>}
      <button className={`${styles.button} ${styles.primary}`} disabled={pending || preparing || !hasFunds}>
        {pending ? 'Saving receipt…' : complimentary ? (service === 'logistics' ? 'Create logistics' : 'Create shipment') : `Pay ${naira.format(fee)}`}
      </button>
    </form>
  )
}
