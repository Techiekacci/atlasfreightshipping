'use client'

import Link from 'next/link'
import { useId, useRef } from 'react'
import styles from './service-chooser.module.css'

const options = [
  { value: 'shipping', label: 'Shipping', description: 'Parcel and freight shipping',
    icon: 'M3 15h18l-3 5H7zM6 15v-4h6v4m0-4V7h6v8M9 11V7h3' },
  { value: 'logistics', label: 'Logistics', description: 'In-state pickup and delivery',
    icon: 'M3 16V6h11v10M14 9h4l3 4v3h-2m-5 0h1m-7 0h6M3 16h1M8 17a2 2 0 1 1-4 0 2 2 0 0 1 4 0Zm11 0a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z' },
] as const

export function ServiceChooser({ className, complimentary = false }: { className: string; complimentary?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  return (
    <>
      <button type="button" className={className} aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
        <span>{complimentary ? 'Create free shipment' : 'Create shipment'}</span><span aria-hidden="true">+</span>
      </button>
      <dialog ref={dialog} className={styles.dialog} aria-labelledby={titleId}>
        <header className={styles.header}>
          <h2 id={titleId}>Create shipment</h2>
          <form method="dialog"><button className={styles.close} aria-label="Close service chooser">×</button></form>
        </header>
        <p className={styles.intro}>Choose a service to continue.</p>
        <div className={styles.options}>
          {options.map(({ value, label, description, icon }) => (
            <Link key={value} href={`/receipts/new?service=${value}`} className={styles.option}
              onNavigate={() => dialog.current?.close()}>
              <span className={styles.icon} aria-hidden="true">
                <svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d={icon} /></svg>
              </span>
              <strong>{label}</strong>
              <span className={styles.description}>{description}</span>
              <span className={styles.arrow} aria-hidden="true">→</span>
            </Link>
          ))}
        </div>
      </dialog>
    </>
  )
}
