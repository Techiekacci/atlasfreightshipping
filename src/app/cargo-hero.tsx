export const cargoHero = {
  mobile: '/hero-cargo-mobile.webp',
  desktop: '/hero-cargo-desktop.webp',
  mobileMaxWidth: 767,
}

export function CargoHeroPreload() {
  return (
    <>
      <link rel="preload" as="image" href={cargoHero.mobile} media={`(max-width: ${cargoHero.mobileMaxWidth}px)`} fetchPriority="high" />
      <link rel="preload" as="image" href={cargoHero.desktop} media={`(width > ${cargoHero.mobileMaxWidth}px)`} fetchPriority="high" />
    </>
  )
}
