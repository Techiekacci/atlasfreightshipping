import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import test from 'node:test'

test('only an opted-in local production build uses HTTP session cookies', async () => {
  const mocks = {
    'server-only': '',
    'next/headers': 'export async function cookies() { return {} }',
    '@supabase/ssr': 'export function createServerClient(_url, _key, options) { return options }',
  }
  const hooks = registerHooks({
    resolve(specifier, context, nextResolve) {
      if (!Object.hasOwn(mocks, specifier)) return nextResolve(specifier, context)
      return { url: 'data:text/javascript,' + encodeURIComponent(mocks[specifier]), shortCircuit: true }
    },
  })
  const env = {
    NODE_ENV: 'production',
    NEXT_PUBLIC_SUPABASE_URL: 'https://example.test',
    NEXT_PUBLIC_SUPABASE_ANON_KEY: 'test-key',
    ATLAS_LOCAL_HTTP_PREVIEW: undefined,
  }
  const previous = Object.fromEntries(Object.keys(env).map(name => [name, process.env[name]]))

  try {
    for (const [name, value] of Object.entries(env)) {
      if (value === undefined) delete process.env[name]
      else process.env[name] = value
    }
    const { createSupabaseSessionClient } = await import('./session.ts')
    assert.deepEqual((await createSupabaseSessionClient()).cookieOptions, {
      httpOnly: true, secure: true, sameSite: 'lax',
    })

    process.env.ATLAS_LOCAL_HTTP_PREVIEW = '1'
    assert.deepEqual((await createSupabaseSessionClient()).cookieOptions, {
      httpOnly: true, secure: false, sameSite: 'lax',
    })
  } finally {
    hooks.deregister()
    for (const [name, value] of Object.entries(previous)) {
      if (value === undefined) delete process.env[name]
      else process.env[name] = value
    }
  }
})
