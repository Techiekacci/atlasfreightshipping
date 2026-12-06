import { randomUUID } from 'node:crypto'
import Form from 'next/form'
import Link from 'next/link'
import type { Metadata } from 'next'
import { requireSuperAdmin } from '../../../lib/auth/account'
import { createSupabaseServiceClient } from '../../../lib/supabase/server'
import styles from '../../receipts/receipt.module.css'
import { DepositForm } from './deposit-form'

export const metadata: Metadata = { title: 'Make a deposit', robots: { index: false, follow: false } }

export default async function DepositPage({ searchParams }: { searchParams: Promise<{ number?: string | string[] }> }) {
  await requireSuperAdmin()
  const { number } = await searchParams
  const supplied = typeof number === 'string' ? number.trim().toUpperCase() : ''
  const normalized = /^\d{8}$/.test(supplied) ? `${supplied}-ATL` : supplied
  const valid = /^\d{8}-ATL$/.test(normalized)
  const { data: recipient, error } = valid
    ? await createSupabaseServiceClient().from('users')
      .select('id,name,email,account_number').eq('account_number', normalized)
      .eq('role', 'user').eq('status', 'active').is('deleted_at', null).maybeSingle()
    : { data: null, error: null }

  return (
    <main className={styles.screen}>
      <header className={styles.receiptHeader}>
        <h1>Make a deposit</h1>
        <Link href="/admin/overview" className={styles.receiptClose} aria-label="Back to admin dashboard">×</Link>
        <p>Credit a user’s Atlas balance.</p>
      </header>
      <Form action="/admin/deposits" className={styles.card}>
        <label>Atlas account number
          <input name="number" defaultValue={supplied.slice(0, 12)} placeholder="48271936-ATL" maxLength={12} required />
        </label>
        <p><button className={styles.button}>Find account</button></p>
        {supplied && !recipient && <p role="status">{error ? 'Account lookup is unavailable.' :
          valid ? 'No active user found for this account number.' : 'Enter an account number like 48271936-ATL.'}</p>}
      </Form>
      {recipient && <DepositForm key={recipient.id} recipient={recipient} request={randomUUID()} />}
    </main>
  )
}
