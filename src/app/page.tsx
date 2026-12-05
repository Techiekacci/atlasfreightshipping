import type { Metadata } from 'next'
import { getActiveAccount } from '../lib/auth/account'
import { Landing } from './home/landing'
import './home/landing.css'

export const metadata: Metadata = {
  title: 'AtlasFreightShipping | Package Delivery & Freight Logistics',
}

export default async function Page() {
  const account = await getActiveAccount(false, '/')
  return <Landing showDashboard={account?.role === 'user'} />
}
