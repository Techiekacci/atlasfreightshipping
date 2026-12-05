import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import test from 'node:test'

test('admin verification routes to Overview only after MFA succeeds', async () => {
  const mocks = new Map([
    ['next/navigation', 'export function redirect(path) { throw new Error(path) } export function notFound() { throw new Error("Not found") }'],
    ['../../../lib/auth/account', `
      let verified = false
      export function setVerified(value) { verified = value }
      export async function getActiveAccount() { return { id: 'admin', role: 'super_admin' } }
      export async function hasAdminMfa() { return verified }
    `],
    ['../../../lib/auth/fields', 'export function field(form, name) { return String(form.get(name) ?? "") }'],
    ['../../../lib/auth/security', 'export async function allowAuthAttempt() { return true } export async function recordLoginActivity() {}'],
    ['../../../lib/auth/sign-in', 'export async function signIn() {}'],
    ['../../../lib/supabase/session', `
      export async function createSupabaseSessionClient() {
        return { auth: { mfa: {
          async listFactors() { return { data: { totp: [{ id: 'factor', factor_type: 'totp' }] } } },
          async challengeAndVerify({ code }) { return { error: code === '123456' ? null : new Error('Invalid code') } },
        } } }
      }
    `],
  ])
  const mockUrl = source => 'data:text/javascript,' + encodeURIComponent(source)
  const hooks = registerHooks({
    resolve(specifier, context, nextResolve) {
      if (!mocks.has(specifier)) return nextResolve(specifier, context)
      return { url: mockUrl(mocks.get(specifier)), shortCircuit: true }
    },
  })
  try {
    const { verifyAdminMfa } = await import('./actions.ts')
    const { setVerified } = await import(mockUrl(mocks.get('../../../lib/auth/account')))
    const form = new FormData()
    form.set('factorId', 'factor')
    form.set('code', '000001')
    assert.match((await verifyAdminMfa({}, form)).error, /could not be verified/)

    form.set('code', '123456')
    await assert.rejects(verifyAdminMfa({}, form), { message: '/admin/overview' })

    setVerified(true)
    await assert.rejects(verifyAdminMfa({}, new FormData()), { message: '/admin/overview' })
  } finally {
    hooks.deregister()
  }
})
