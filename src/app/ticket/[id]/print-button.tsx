'use client'

import styles from '../../receipts/receipt.module.css'

export function PrintButton() {
  return <button className={styles.button} type="button" onClick={() => window.print()}>Print or save as PDF</button>
}
