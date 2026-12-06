import type { ReactNode } from 'react'
import { CargoHeroPreload } from '../cargo-hero'

export default function TrackingLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <CargoHeroPreload />
      {children}
    </>
  )
}
