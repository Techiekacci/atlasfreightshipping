'use client'

import { useEffect } from 'react'
import styles from '../../receipts/receipt.module.css'

export function PrintButton({ autoPrint = false }: { autoPrint?: boolean }) {
  useEffect(() => {
    if (autoPrint) window.print()
  }, [autoPrint])

  return <button className={styles.button} type="button" onClick={() => window.print()}>Print or save as PDF</button>
}
