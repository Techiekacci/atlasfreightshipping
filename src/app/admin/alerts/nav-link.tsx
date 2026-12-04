import Link from 'next/link'
import { getActiveAccount, hasAdminMfa } from '../../../lib/auth/account'
import { openAlertCount } from './data'
import styles from './alerts.module.css'

export async function AlertsNavLink() {
  const account = await getActiveAccount()
  if (account?.role !== 'super_admin' || account.must_change_password || !await hasAdminMfa()) return null
  const open = await openAlertCount()
  return <Link href="/admin/alerts">Alerts {open !== null && <span className={styles.badge} aria-label={`${open} open alerts`}>{open}</span>}</Link>
}
