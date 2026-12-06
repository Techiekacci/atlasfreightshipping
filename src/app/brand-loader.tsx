import Image from 'next/image'
import styles from './brand-loader.module.css'

export function BrandLoader({ label }: { label: string }) {
  return (
    <div role="status" className={styles.loader}>
      <span className={styles.mark} aria-hidden="true">
        <Image src="/loader-iconmark.png" alt="" width={112} height={112} unoptimized loading="eager" />
      </span>
      <span className={styles.label}>{label}</span>
    </div>
  )
}
