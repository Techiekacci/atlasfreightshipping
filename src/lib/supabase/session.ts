import 'server-only'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

export async function createSupabaseSessionClient(writable = false, onReadOnlyRefresh?: () => void) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !key) throw new Error('Supabase session configuration is missing.')

  const cookieStore = await cookies()
  return createServerClient(url, key, {
    cookieOptions: {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production' && process.env.ATLAS_LOCAL_HTTP_PREVIEW !== '1',
      sameSite: 'lax',
    },
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (updates) => {
        if (writable) {
          for (const { name, value, options } of updates) {
            cookieStore.set(name, value, options)
          }
        } else {
          onReadOnlyRefresh?.()
        }
      },
    },
  })
}
