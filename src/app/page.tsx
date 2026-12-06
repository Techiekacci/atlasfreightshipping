import type { Metadata } from 'next'
import { Suspense } from 'react'
import { getActiveAccount } from '../lib/auth/account'
import { BrandLoader } from './brand-loader'
import { CargoHeroPreload } from './cargo-hero'
import { Landing } from './home/landing'
import './home/landing.css'

export const metadata: Metadata = {
  title: 'AtlasFreightShipping | Package Delivery & Freight Logistics',
}

export default function Page() {
  return (
    <>
      <CargoHeroPreload />
      <Suspense fallback={<BrandLoader label="Loading homepage…" />}>
        <HomeContent />
      </Suspense>
    </>
  )
}

async function HomeContent() {
  const account = await getActiveAccount(false, '/')
  return <Landing showDashboard={account?.role === 'user'} />
}
