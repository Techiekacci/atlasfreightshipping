import 'server-only'
import { createSupabaseServiceClient } from '../supabase/server'

type AuditEntry = {
  actorId: string
  action: string
  targetType: string
  targetId: string
  oldValue: Record<string, unknown> | null
  newValue: Record<string, unknown> | null
}

export async function recordAudit(entry: AuditEntry) {
  const { error } = await createSupabaseServiceClient().from('audit_log').insert({
    actor_id: entry.actorId,
    action: entry.action,
    target_type: entry.targetType,
    target_id: entry.targetId,
    old_value: entry.oldValue,
    new_value: entry.newValue,
  })
  if (error) throw new Error('Unable to record the admin action.')
}
