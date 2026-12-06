'use client'

import Link from 'next/link'
import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import styles from './overview/overview.module.css'

export function AdminNavigation({ children, mobileAction }: { children: ReactNode; mobileAction?: ReactNode }) {
  const panel = useRef<HTMLDialogElement>(null)
  const panelId = useId()
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const mobile = window.matchMedia('(max-width: 650px)')
    function closeOnDesktop() {
      if (!mobile.matches) panel.current?.close()
    }
    mobile.addEventListener('change', closeOnDesktop)
    return () => mobile.removeEventListener('change', closeOnDesktop)
  }, [])

  return (
    <>
      <aside className={`${styles.sidebar} ${styles.desktopSidebar}`}>{children}</aside>
      <header className={styles.mobileBar}>
        <Link href="/admin/overview" className={styles.brand}>Atlas<b>Freight</b>Shipping</Link>
        {mobileAction}
        <button type="button" className={styles.menuButton} aria-label="Open admin menu" aria-expanded={open} aria-controls={panelId}
          onClick={() => { panel.current?.showModal(); setOpen(true) }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      </header>
      <dialog ref={panel} id={panelId} className={styles.mobileDrawer} aria-label="Admin menu"
        onClose={() => setOpen(false)}
        onClick={event => {
          if (event.target === event.currentTarget ||
            (event.target instanceof Element && event.target.closest('a[href]') &&
              !event.metaKey && !event.ctrlKey && !event.altKey && !event.shiftKey)) {
            event.currentTarget.close()
          }
        }}>
        <div className={styles.sidebar}>
          <button type="button" className={styles.menuButton + ' ' + styles.drawerClose} aria-label="Close admin menu" onClick={() => panel.current?.close()} autoFocus>×</button>
          {children}
        </div>
      </dialog>
    </>
  )
}
