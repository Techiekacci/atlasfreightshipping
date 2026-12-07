'use server'

import { revalidatePath } from 'next/cache'
import { requireSuperAdmin } from '../../../lib/auth/account'
import { createSupabaseServiceClient } from '../../../lib/supabase/server'

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export async function toggleUserStatusAction(form: FormData) {
  const admin = await requireSuperAdmin(true)
  const userId = String(form.get('user_id') ?? '').trim()
  if (!uuidPattern.test(userId)) throw new Error('Invalid user.')
  if (userId === admin.id) throw new Error('You cannot pause your own account.')

  const client = createSupabaseServiceClient()
  const { data: target, error: loadError } = await client
    .from('users')
    .select('id,status')
    .eq('id', userId)
    .is('deleted_at', null)
    .maybeSingle()
  if (loadError || !target) throw new Error('User not found.')

  const nextStatus = target.status === 'active' ? 'inactive' : 'active'
  const { error: updateError } = await client
    .from('users')
    .update({ status: nextStatus })
    .eq('id', userId)
  if (updateError) throw new Error('Unable to update account status.')

  await client.auth.admin.updateUserById(userId, {
    ban_duration: nextStatus === 'inactive' ? '876000h' : 'none',
  })

  await client.from('audit_log').insert({
    actor_id: admin.id,
    action: nextStatus === 'inactive' ? 'user_paused' : 'user_unpaused',
    target_type: 'user',
    target_id: userId,
    old_value: { status: target.status },
    new_value: { status: nextStatus },
  })

  await client.from('activity_events').insert({
    actor_id: admin.id,
    type: nextStatus === 'inactive' ? 'user_paused' : 'user_unpaused',
    target_id: userId,
    summary: nextStatus === 'inactive' ? 'Paused user account' : 'Unpaused user account',
  })

  revalidatePath(`/admin/users/${userId}`)
  revalidatePath('/admin/users')
}

export async function emptyUserBalanceAction(form: FormData) {
  const admin = await requireSuperAdmin(true)
  const userId = String(form.get('user_id') ?? '').trim()
  const note = String(form.get('note') ?? '').trim()
  if (!uuidPattern.test(userId)) throw new Error('Invalid user.')
  if (!note) throw new Error('A note is required when emptying a balance.')

  const client = createSupabaseServiceClient()
  const { data: target, error: loadError } = await client
    .from('users')
    .select('id,balance')
    .eq('id', userId)
    .is('deleted_at', null)
    .maybeSingle()
  if (loadError || !target) throw new Error('User not found.')

  const currentBalance = Number(target.balance)
  if (!(currentBalance > 0)) throw new Error('Account balance is already zero.')

  const { error: txError } = await client.from('balance_transactions').insert({
    user_id: userId,
    amount: -currentBalance,
    type: 'admin_debit',
    note,
    created_by: admin.id,
  })
  if (txError) throw new Error('Unable to record balance debit.')

  const { error: updateError } = await client
    .from('users')
    .update({ balance: 0 })
    .eq('id', userId)
  if (updateError) throw new Error('Unable to empty account balance.')

  await client.from('audit_log').insert({
    actor_id: admin.id,
    action: 'user_balance_emptied',
    target_type: 'user',
    target_id: userId,
    old_value: { balance: currentBalance },
    new_value: { balance: 0, note },
  })

  await client.from('activity_events').insert({
    actor_id: admin.id,
    type: 'admin_debit',
    target_id: userId,
    summary: `Emptied user balance (${note})`,
  })

  revalidatePath(`/admin/users/${userId}`)
  revalidatePath('/admin/users')
}
