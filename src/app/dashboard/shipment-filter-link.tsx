'use client'

import Link, { useLinkStatus } from 'next/link'
import styles from './dashboard.module.css'

function FilterStatus() {
  const { pending } = useLinkStatus()
  return <span className={styles.filterStatus} data-pending={pending} role="status">{pending ? 'Loading shipments' : ''}</span>
}

export function ShipmentFilterLink({ href, current, children }: { href: string; current: boolean; children: string }) {
  return (
    <Link href={href} prefetch scroll={false} aria-current={current ? 'true' : undefined}>
      {children}
      <FilterStatus />
    </Link>
  )
}
