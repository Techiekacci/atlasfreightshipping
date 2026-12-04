'use client'

import { createBrowserClient } from '@supabase/ssr'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { ActivityEventRow } from './data'
import styles from './activity.module.css'

const EVENT_TYPES = [
  { value: 'all', label: 'All events' },
  { value: 'login', label: 'Logins' },
  { value: 'failed_login', label: 'Failed logins' },
  { value: 'receipt_created', label: 'Receipts created' },
  { value: 'shipment_updated', label: 'Stage & location updates' },
  { value: 'topup_submitted', label: 'Top-ups submitted' },
  { value: 'topup_approved', label: 'Top-ups approved' },
  { value: 'admin_action', label: 'Admin actions' },
] as const

function formatTime(iso: string) {
  try {
    return new Intl.DateTimeFormat('en-NG', {
      dateStyle: 'short',
      timeStyle: 'medium',
      timeZone: 'Africa/Lagos',
    }).format(new Date(iso))
  } catch {
    return iso
  }
}

export function ActivityFeed({ initialEvents }: { initialEvents: ActivityEventRow[] }) {
  const [events, setEvents] = useState<ActivityEventRow[]>(initialEvents)
  const [queued, setQueued] = useState<ActivityEventRow[]>([])
  const [paused, setPaused] = useState(false)
  const [eventType, setEventType] = useState<string>('all')
  const [query, setQuery] = useState('')
  const [liveStatus, setLiveStatus] = useState<'connecting' | 'live' | 'error'>(() =>
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? 'connecting' : 'error',
  )
  const pausedRef = useRef(paused)

  useEffect(() => {
    pausedRef.current = paused
  }, [paused])

  useEffect(() => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    if (!url || !key) {
      return
    }

    const supabase = createBrowserClient(url, key)
    const channel = supabase
      .channel('admin-live-activity')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'activity_events' },
        (payload) => {
          const row = payload.new as {
            id: string
            type: string
            actor_id: string | null
            summary: string
            ref: string | null
            created_at: string
          }
          const incoming: ActivityEventRow = {
            id: row.id,
            type: row.type,
            actor_id: row.actor_id,
            actor_name: null,
            actor_email: null,
            summary: row.summary,
            ref: row.ref,
            created_at: row.created_at,
          }
          if (pausedRef.current) {
            setQueued((prev) => [incoming, ...prev])
          } else {
            setEvents((prev) => [incoming, ...prev].slice(0, 200))
          }
        },
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') setLiveStatus('live')
        else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') setLiveStatus('error')
      })

    return () => {
      void supabase.removeChannel(channel)
    }
  }, [])

  function togglePause() {
    if (paused) {
      if (queued.length > 0) {
        setEvents((prev) => [...queued, ...prev].slice(0, 200))
        setQueued([])
      }
      setPaused(false)
    } else {
      setPaused(true)
    }
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return events.filter((item) => {
      if (eventType !== 'all' && item.type !== eventType) return false
      if (!q) return true
      return (
        (item.actor_name?.toLowerCase().includes(q) ?? false) ||
        (item.actor_email?.toLowerCase().includes(q) ?? false) ||
        (item.ref?.toLowerCase().includes(q) ?? false) ||
        item.summary.toLowerCase().includes(q)
      )
    })
  }, [events, eventType, query])

  return (
    <section className={styles.feedSection} aria-label="Activity stream">
      <div className={styles.controls}>
        <div className={styles.filters}>
          <select
            aria-label="Filter by event type"
            value={eventType}
            onChange={(e) => setEventType(e.target.value)}
            className={styles.select}
          >
            {EVENT_TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
          <input
            type="search"
            aria-label="Filter by user, email, or tracking number"
            placeholder="Filter by user, email, or tracking number..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className={styles.search}
          />
        </div>
        <div className={styles.actions}>
          <span className={styles.statusPill} data-state={liveStatus}>
            {liveStatus === 'live' ? 'Realtime connected' : liveStatus === 'connecting' ? 'Connecting...' : 'Realtime unavailable'}
          </span>
          <button type="button" onClick={togglePause} className={styles.pauseButton}>
            {paused ? `Resume (${queued.length} queued)` : 'Pause'}
          </button>
        </div>
      </div>

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Time</th>
              <th>Event</th>
              <th>Actor</th>
              <th>Summary</th>
              <th>Reference</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className={styles.empty}>
                  No matching activity events.
                </td>
              </tr>
            ) : (
              filtered.map((item) => (
                <tr key={item.id}>
                  <td className={styles.time}>{formatTime(item.created_at)}</td>
                  <td>
                    <span className={styles.typeBadge}>{item.type}</span>
                  </td>
                  <td>
                    {item.actor_name || item.actor_email ? (
                      <div>
                        <div>{item.actor_name ?? 'Unknown'}</div>
                        {item.actor_email && <div className={styles.muted}>{item.actor_email}</div>}
                      </div>
                    ) : (
                      <span className={styles.muted}>{item.actor_id ?? 'System'}</span>
                    )}
                  </td>
                  <td>{item.summary}</td>
                  <td className={styles.ref}>{item.ref ?? '—'}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  )
}
