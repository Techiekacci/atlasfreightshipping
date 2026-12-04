import Link from 'next/link'
import { requireSuperAdmin } from '../../../lib/auth/account'
import { openAlertCount } from './data'
import styles from './alerts.module.css'

export async function AlertsNavLink() {
  await requireSuperAdmin()
  const open = await openAlertCount()
  return <Link href="/admin/alerts">Alerts {open !== null && <span className={styles.badge} aria-label={`${open} open alerts`}>{open}</span>}</Link>
}
