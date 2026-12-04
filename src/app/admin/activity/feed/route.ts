import { requireAdminOrSupport } from '../../../../lib/auth/account'
import { loadActivityEvents } from '../data'

export async function GET(request: Request) {
  await requireAdminOrSupport(true)
  const params = new URL(request.url).searchParams
  const date = params.get('date')
  const id = params.get('id')
  const cursor = date && id && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{1,6})?(?:Z|\+00:00)$/.test(date)
    && /^[a-f0-9-]{36}$/i.test(id) ? { date, id } : undefined
  if ((date || id) && !cursor) return Response.json({ error: 'Invalid cursor.' }, { status: 400 })
  return Response.json(await loadActivityEvents(cursor), { headers: { 'cache-control': 'private, no-store' } })
}
