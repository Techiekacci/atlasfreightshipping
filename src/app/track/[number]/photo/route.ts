import { getPublicTracking } from '../../../../lib/shipments/data'
import { trackingPattern } from '../../../../lib/shipments/stages'
import { photoTypes } from '../../../../lib/receipts/fields'
import { createSupabaseServiceClient } from '../../../../lib/supabase/server'

export async function GET(_request: Request, { params }: { params: Promise<{ number: string }> }) {
  const { number } = await params
  if (!trackingPattern.test(number)) return new Response(null, { status: 404 })
  const shipment = await getPublicTracking(number)
  if (!shipment?.photo_path) return new Response(null, { status: 404 })

  const { data, error } = await createSupabaseServiceClient().storage
    .from('atlas-package-photos').download(shipment.photo_path)
  if (error || !data || !photoTypes.includes(data.type)) return new Response(null, { status: 404 })

  return new Response(data, {
    headers: { 'content-type': data.type, 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' },
  })
}
