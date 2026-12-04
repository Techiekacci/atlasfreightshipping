import type { Metadata } from 'next'
import { Landing } from './home/landing'
import './home/landing.css'

export const metadata: Metadata = {
  title: 'AtlasFreightShipping | Ocean Cargo & Maritime Logistics',
}

export default function Page() {
  return <Landing />
}
