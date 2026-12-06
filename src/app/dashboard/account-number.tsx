'use client'

import { useEffect, useId, useRef, useState } from 'react'
import styles from './dashboard.module.css'

export function AccountNumber({ number }: { number: string }) {
  const id = useId()
  const input = useRef<HTMLInputElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const [status, setStatus] = useState('')

  useEffect(() => {
    if (status !== 'Copied') return
    const timeout = window.setTimeout(() => setStatus(''), 2000)
    return () => window.clearTimeout(timeout)
  }, [status])

  async function copy() {
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(number)
      } else {
        input.current?.select()
        if (!document.execCommand('copy')) throw new Error('Clipboard unavailable')
        input.current?.setSelectionRange(0, 0)
        button.current?.focus({ preventScroll: true })
      }
      setStatus('Copied')
    } catch {
      input.current?.select()
      setStatus('Select and copy the account number.')
    }
  }

  return (
    <div className={styles.accountNumber}>
      <div>
        <label htmlFor={id}>Atlas account number</label>
        <input ref={input} id={id} readOnly value={number} size={12} />
        <small role="status" className={status === 'Copied' ? styles.copyAnnouncement : undefined}>{status}</small>
      </div>
      <button ref={button} type="button" aria-label="Copy account number" onClick={copy}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          {status === 'Copied' ? <path d="m5 12 4 4L19 6" /> : (
            <><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" /></>
          )}
        </svg>
      </button>
    </div>
  )
}
