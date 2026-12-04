import 'server-only'
import { createHash } from 'node:crypto'
import { headers } from 'next/headers'
import { createSupabaseServiceClient } from '../supabase/server'

const rules = {
  login: { account: 8, network: 60, seconds: 600 },
  signup: { account: 3, network: 25, seconds: 3600 },
  mfa: { account: 8, network: 60, seconds: 600 },
  reauthenticate: { account: 8, network: 60, seconds: 600 },
}

export async function allowAuthAttempt(scope: keyof typeof rules, subject: string) {
  const limits = rules[scope]
  const requestHeaders = await headers()
  const network = process.env.VERCEL === '1'
    ? requestHeaders.get('x-vercel-forwarded-for')?.split(',')[0]?.trim() || 'unknown'
    : 'shared'
  const client = createSupabaseServiceClient()

  async function consume(dimension: string, value: string, maxAttempts: number) {
    const { data, error } = await client.rpc('consume_atlas_rate_limit', {
      request_scope: `${scope}:${dimension}`,
      request_subject: createHash('sha256').update(value).digest('hex'),
      max_attempts: maxAttempts,
      window_seconds: limits.seconds,
    })
    return !error && data === true
  }

  return await consume('network', network, limits.network) && await consume('account', subject, limits.account)
}

export async function recordLoginActivity(type: 'login' | 'failed_login' | 'logout', email: string, actorId?: string) {
  const client = createSupabaseServiceClient()
  if (!actorId) {
    const { data } = await client.from('users').select('id').eq('email', email).maybeSingle()
    actorId = data?.id
  }
  const summaries = { login: 'Signed in', failed_login: 'Sign-in failed', logout: 'Signed out' }
  const { error } = await client.from('activity_events').insert({
    type, actor_id: actorId || null, summary: summaries[type], ref: email,
  })
  if (error) console.error('Unable to record sign-in activity', error.code)
}
