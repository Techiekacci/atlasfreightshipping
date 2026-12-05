'use client'

import Link from 'next/link'
import { useEffect, useId, useRef } from 'react'
import { AccountForm } from './account-form'
import { login, submitSignup } from './actions'
import styles from './form.module.css'

export type AuthMode = 'login' | 'signup'

function AuthPanel({ mode, titleId, onClose, onSwitch }: {
  mode: AuthMode
  titleId: string
  onClose?: () => void
  onSwitch?: (mode: AuthMode) => void
}) {
  const isLogin = mode === 'login'
  const otherMode = isLogin ? 'signup' : 'login'
  const otherLabel = isLogin ? 'Request an account' : 'Log in'

  return (
    <div className={styles.accessPanel}>
      <header className={styles.accessHeader}>
        <div>
          {onSwitch ? (
            <div className={styles.accessToggle} role="group" aria-label="Account access" data-mode={mode}>
              <button type="button" aria-pressed={!isLogin} onClick={() => onSwitch('signup')}>Sign up</button>
              <button type="button" aria-pressed={isLogin} onClick={() => onSwitch('login')}>Login</button>
            </div>
          ) : <span className={styles.accessBrand}>AtlasFreightShipping</span>}
          <h1 id={titleId}>{isLogin ? 'Log in' : 'Request an account'}</h1>
          <p>{isLogin ? 'Enter the email and password for your account.' : 'Tell us about yourself and our support team will reach out.'}</p>
        </div>
        {onClose ? (
          <button type="button" className={styles.accessClose} aria-label="Close" onClick={onClose}>×</button>
        ) : (
          <Link href="/" className={styles.accessClose} aria-label="Back to home">×</Link>
        )}
      </header>

      {isLogin ? (
        <AccountForm key="login" action={login} submit="Log in">
          <label className={styles.wide}>Email<input name="email" type="email" autoComplete="username" required /></label>
          <label className={styles.wide}>Password<input name="password" type="password" autoComplete="current-password" required /></label>
        </AccountForm>
      ) : (
        <AccountForm key="signup" action={submitSignup} submit="Request an account" confirmation={{
          title: 'Request received',
          message: 'Contact support for further account creation process.',
          dismiss: 'Okay',
        }}>
          <label>Full name<input name="name" autoComplete="name" maxLength={120} required /></label>
          <label>Phone<input name="phone" type="tel" autoComplete="tel" placeholder="+234" maxLength={32} required /></label>
          <label className={styles.wide}>Email<input name="email" type="email" autoComplete="email" maxLength={254} required /></label>
          <label className={styles.wide}>Message (optional)<textarea name="message" rows={2} maxLength={2000} /></label>
        </AccountForm>
      )}

      {!onSwitch && (
        <p className={styles.accessSwitch}>
          {isLogin ? 'Need an account?' : 'Already have an account?'}{' '}
          <Link href={`/${otherMode}`}>{otherLabel}</Link>
        </p>
      )}
    </div>
  )
}

export function AuthAccessPage({ mode }: { mode: AuthMode }) {
  const titleId = useId()
  return (
    <main className={styles.accessPage} aria-labelledby={titleId}>
      <AuthPanel mode={mode} titleId={titleId} />
    </main>
  )
}

export function AuthAccessDialog({ mode, onClose, onSwitch }: {
  mode: AuthMode | null
  onClose: () => void
  onSwitch: (mode: AuthMode) => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    if (mode && dialog.current && !dialog.current.open) dialog.current.showModal()
  }, [mode])

  return (
    <dialog
      ref={dialog}
      className={styles.accessDialog}
      aria-labelledby={mode ? titleId : undefined}
      onClose={onClose}
      onClick={event => {
        if (event.target === event.currentTarget) event.currentTarget.close()
      }}
    >
      {mode && <AuthPanel mode={mode} titleId={titleId} onClose={() => dialog.current?.close()} onSwitch={onSwitch} />}
    </dialog>
  )
}
