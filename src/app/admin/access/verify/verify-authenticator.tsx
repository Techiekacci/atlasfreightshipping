'use client'

import Image from 'next/image'
import { useActionState } from 'react'
import { AccountForm } from '../../../(auth)/account-form'
import styles from '../../../(auth)/form.module.css'
import { enrollAdminMfa, verifyAdminMfa, type EnrollmentState } from '../actions'

export function VerifyAuthenticator({ factors }: { factors: { id: string; label?: string }[] }) {
  const [state, enroll, pending] = useActionState<EnrollmentState>(enrollAdminMfa, {})
  const enrollment = state.enrollment

  if (!factors.length && !enrollment) {
    return (
      <form action={enroll} className={styles.card}>
        <p>Set up an authenticator app to continue.</p>
        {state.error && <p className={styles.error} role="alert">{state.error}</p>}
        <button className={styles.button} disabled={pending}>{pending ? 'Setting up…' : 'Set up authenticator'}</button>
      </form>
    )
  }

  return (
    <>
      {enrollment && (
        <div className={styles.card}>
          <p>Scan this code in your authenticator app, or enter the setup key manually.</p>
          <Image src={enrollment.qrCode} width={180} height={180} alt="Authenticator setup QR code" unoptimized />
          <p>Setup key <code>{enrollment.secret}</code></p>
        </div>
      )}
      <AccountForm action={verifyAdminMfa} submit="Verify code">
        {enrollment ? <input type="hidden" name="factorId" value={enrollment.id} /> : (
          <label className={styles.wide}>Authenticator
            <select name="factorId">
              {factors.map((factor, index) => <option value={factor.id} key={factor.id}>{factor.label || `Authenticator ${index + 1}`}</option>)}
            </select>
          </label>
        )}
        <label className={styles.wide}>Six-digit code
          <input name="code" inputMode="numeric" autoComplete="one-time-code" minLength={6} maxLength={6} required />
        </label>
      </AccountForm>
    </>
  )
}
