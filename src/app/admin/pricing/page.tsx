import type { Metadata } from 'next'
import { PendingSubmit } from '../../pending-submit'
import { AdminNavigation } from '../admin-navigation'
import Link from 'next/link'
import { requireSuperAdmin } from '../../../lib/auth/account'
import { createSupabaseServiceClient } from '../../../lib/supabase/server'
import { AlertsNavLink } from '../alerts/nav-link'
import shell from '../overview/overview.module.css'
import {
  saveAlertThresholdsAction,
  savePaymentDetailsAction,
  savePricingAction,
} from './actions'
import styles from './pricing.module.css'

export const metadata: Metadata = { title: 'Admin Pricing & Rules', robots: { index: false, follow: false } }

type PaymentDetails = {
  bank_name?: string
  account_name?: string
  account_number?: string
  crypto_network?: string
  crypto_address?: string
}

type AlertThresholds = {
  failed_login_count?: number
  failed_login_minutes?: number
  stuck_days?: number
  location_days?: number
}

export default async function PricingPage() {
  await requireSuperAdmin()
  const client = createSupabaseServiceClient()
  const { data } = await client
    .from('settings')
    .select('key,value')
    .in('key', ['shipping_fee', 'minimum_topup', 'payment_details', 'alert_thresholds'])

  const settings = new Map((data ?? []).map((row) => [row.key, row.value]))
  const shippingFee = Number(settings.get('shipping_fee') ?? 10000)
  const minimumTopup = Number(settings.get('minimum_topup') ?? 5000)
  const payment = (settings.get('payment_details') ?? {}) as PaymentDetails
  const thresholds = (settings.get('alert_thresholds') ?? {}) as AlertThresholds

  return (
    <div className={shell.shell}>
      <AdminNavigation>
        <Link href="/admin/overview" className={shell.brand}>Atlas<b>Freight</b>Shipping</Link>
        <nav aria-label="Admin navigation">
          <Link href="/admin/overview">Overview</Link>
          <Link href="/admin/activity">Live activity</Link>
          <AlertsNavLink />
          <Link href="/admin/users">Users</Link>
          <Link href="/admin/shipments">Shipments</Link>
          <Link href="/admin/receipts">Receipts</Link>
          <Link href="/admin/transactions">Transactions</Link>
          <Link href="/admin/signup-requests">Signup requests</Link>
          <Link href="/admin/pricing" aria-current="page" className={shell.selected}>Pricing &amp; rules</Link>
          <Link href="/admin/create-account">Create account</Link>
          <Link href="/admin/deposits">Make a deposit</Link>
        </nav>
      </AdminNavigation>

      <main className={shell.main}>
        <header className={shell.header}>
          <div>
            <h1>Pricing &amp; rules</h1>
            <p className={styles.subtitle}>Manage shipping fees, top-up limits, payment details, and alert thresholds.</p>
          </div>
        </header>

        <div className={styles.grid}>
          <form action={savePricingAction} className={styles.card}>
            <h2>Fees &amp; limits</h2>
            <label className={styles.field}>
              <span>Shipping fee (₦)</span>
              <input name="shipping_fee" type="number" min={0} max="999999999999.99" step="0.01" defaultValue={shippingFee} required />
            </label>
            <label className={styles.field}>
              <span>Minimum top-up (₦)</span>
              <input name="minimum_topup" type="number" min={0} max="999999999999.99" step="0.01" defaultValue={minimumTopup} required />
            </label>
            <PendingSubmit className={styles.button} pendingLabel="Saving pricing…">Save pricing</PendingSubmit>
          </form>

          <form action={saveAlertThresholdsAction} className={styles.card}>
            <h2>Alert rules</h2>
            <label className={styles.field}>
              <span>Failed logins before alert</span>
              <input name="failed_login_count" type="number" min={1} defaultValue={thresholds.failed_login_count ?? 5} required />
            </label>
            <label className={styles.field}>
              <span>Failed login window (minutes)</span>
              <input name="failed_login_minutes" type="number" min={1} defaultValue={thresholds.failed_login_minutes ?? 10} required />
            </label>
            <label className={styles.field}>
              <span>Stuck shipment threshold (days)</span>
              <input name="stuck_days" type="number" min={1} defaultValue={thresholds.stuck_days ?? 3} required />
            </label>
            <label className={styles.field}>
              <span>Missing in-transit location (days)</span>
              <input name="location_days" type="number" min={1} defaultValue={thresholds.location_days ?? 3} required />
            </label>
            <PendingSubmit className={styles.button} pendingLabel="Saving rules…">Save rules</PendingSubmit>
          </form>

          <form action={savePaymentDetailsAction} className={styles.card}>
            <h2>Top-up payment details</h2>
            <label className={styles.field}>
              <span>Bank name</span>
              <input name="bank_name" type="text" defaultValue={payment.bank_name ?? ''} />
            </label>
            <label className={styles.field}>
              <span>Account name</span>
              <input name="account_name" type="text" defaultValue={payment.account_name ?? ''} />
            </label>
            <label className={styles.field}>
              <span>Account number</span>
              <input name="account_number" type="text" defaultValue={payment.account_number ?? ''} />
            </label>
            <label className={styles.field}>
              <span>Crypto network</span>
              <input name="crypto_network" type="text" defaultValue={payment.crypto_network ?? ''} />
            </label>
            <label className={styles.field}>
              <span>Crypto address</span>
              <input name="crypto_address" type="text" defaultValue={payment.crypto_address ?? ''} />
            </label>
            <PendingSubmit className={styles.button} pendingLabel="Saving payment details…">Save payment details</PendingSubmit>
          </form>
        </div>
      </main>
    </div>
  )
}
