import { redirect } from 'next/navigation'
import { createSupabaseSessionClient } from '../../../lib/supabase/session'

export async function GET(request: Request) {
  const next = new URL(request.url).searchParams.get('next')
  const page = next === '/' || next === '/dashboard' || next === '/change-password'
    || next === '/admin/create-account' || next === '/admin/overview'
    ? next
    : '/account'
  const client = await createSupabaseSessionClient(true)
  const { data: { user } } = await client.auth.getUser()
  redirect(user || page === '/' ? page : '/login')
}
