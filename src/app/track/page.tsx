import { redirect } from 'next/navigation'
import { trackingPattern } from '../../lib/shipments/stages'
import { TrackingShell } from './tracking-shell'

export default async function TrackSearchPage({ searchParams }: { searchParams: Promise<{ number?: string | string[] }> }) {
  const { number } = await searchParams
  const query = typeof number === 'string' ? number.trim().toUpperCase() : ''
  if (trackingPattern.test(query)) redirect(`/track/${query}`)

  return (
    <TrackingShell
      number={query.slice(0, 12)}
      error={number ? 'Enter a tracking number in the format AFS-8K2M4Q9X.' : undefined}
    />
  )
}
