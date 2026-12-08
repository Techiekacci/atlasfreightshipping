import type { NextRequest } from 'next/server'
import { getActiveAccount, hasAdminMfa } from '../../../lib/auth/account'
import { field } from '../../../lib/auth/fields'
import { maxPhotoBytes, moneyPattern, receiptIdPattern, receiptTextLimits, weightPattern } from '../../../lib/receipts/fields'
import { readReceiptForm } from '../../../lib/receipts/form-data'
import { checkPhoto, uploadReceiptPhoto } from '../../../lib/receipts/photo'
import { createSupabaseServiceClient } from '../../../lib/supabase/server'

const maxBodyBytes = maxPhotoBytes + 64 * 1024

function failure(error: string, status: number) {
  return Response.json({ error }, { status })
}

export async function POST(request: NextRequest) {
  const host = request.headers.get('host')
  const forwardedProtocol = request.headers.get('x-forwarded-proto')?.split(',')[0].trim()
  const protocol = forwardedProtocol === 'https' ? 'https:' : request.nextUrl.protocol
  if (!host || request.headers.get('origin') !== `${protocol}//${host}`) {
    return failure('Submit the receipt from the AtlasFreightShipping form.', 403)
  }

  const account = await getActiveAccount(true)
  if (!account || account.must_change_password ||
    (account.role !== 'user' && (account.role !== 'super_admin' || !await hasAdminMfa(true)))) {
    return failure('Sign in and finish setting up your account to create a receipt.', 401)
  }

  if (Number(request.headers.get('content-length')) > maxBodyBytes) {
    return failure('The prepared package photo must be 300 KB or smaller.', 413)
  }
  const form = await readReceiptForm(request, maxBodyBytes)
  if (!form) return failure('The receipt form is invalid or the package photo exceeds 300 KB.', 400)

  const id = field(form, 'submissionId')
  const fee = field(form, 'fee')
  const service = field(form, 'service') || 'shipping'
  if (!receiptIdPattern.test(id) || !moneyPattern.test(fee) || (service !== 'shipping' && service !== 'logistics')) {
    return failure('Reload the receipt form and try again.', 400)
  }

  const client = createSupabaseServiceClient()
  const existing = () => client.from('receipts').select('image_url').eq('id', id).eq('user_id', account.id).maybeSingle()
  const previous = await existing()
  if (previous.error) return failure('The receipt could not be checked. Try again.', 503)
  const ticket = { ticketUrl: `/ticket/${id}` }
  if (previous.data) return Response.json(ticket)

  const details = Object.fromEntries(
    Object.entries(receiptTextLimits).map(([name]) => [name, field(form, name).trim()]),
  )
  if (Object.entries(receiptTextLimits).some(([name, limit]) => !details[name] || details[name].length > limit)) {
    return failure('Check the sender and recipient details and the package description. Addresses can be up to 120 characters each.', 400)
  }

  const weight = field(form, 'weight').trim()
  if (!weightPattern.test(weight) || Number(weight) <= 0) {
    return failure('Enter a positive weight.', 400)
  }

  const file = form.get('photo')
  let photoPath: string | null = null
  if (file instanceof File && file.size > 0) {
    if (!await checkPhoto(file)) return failure('Use a JPEG, PNG, or WebP image of 300 KB or smaller.', 400)
    photoPath = await uploadReceiptPhoto(account.id, id, file)
    if (!photoPath) return failure('The package photo could not be saved. Try again.', 503)
  }

  const result = await client.rpc(service === 'logistics' ? 'create_atlas_logistics_receipt' : 'create_atlas_receipt', {
    account_id: account.id,
    submission_id: id,
    agreed_fee: Number(fee),
    details: {
      ...details,
      origin: details.senderAddress,
      destination: details.receiverAddress,
      weight,
      declaredValue: 0,
    },
    photo_path: photoPath,
  })

  if (result.data === 'created') {
    const datePattern = /^\d{4}-\d{2}-\d{2}$/
    const createdDate = String(form.get('createdDate') ?? '').trim()
    const arrivalDate = String(form.get('arrivalDate') ?? '').trim()
    if (datePattern.test(createdDate)) {
      const iso = `${createdDate}${new Date().toISOString().slice(10)}`
      const { data: shipmentRow } = await client
        .from('shipments')
        .select('id')
        .eq('receipt_id', id)
        .maybeSingle()
      await Promise.all([
        client.from('receipts').update({ created_at: iso }).eq('id', id),
        client.from('shipments').update({ created_at: iso }).eq('receipt_id', id),
        shipmentRow
          ? client.from('shipment_updates').update({ created_at: iso }).eq('shipment_id', shipmentRow.id).eq('stage', 'pending')
          : Promise.resolve(),
      ])
    }
    if (datePattern.test(arrivalDate)) {
      await client.from('shipments').update({ eta: `${arrivalDate}T12:00:00Z` }).eq('receipt_id', id)
    }
    return Response.json(ticket, { status: 201 })
  }

  if (result.error) {
    const receipt = await existing()
    if (receipt.data) return Response.json(ticket)
    return failure('Could not confirm the receipt. Retry this form to check without paying twice.', 503)
  }

  switch (result.data) {
    case 'duplicate': return Response.json(ticket)
    case 'fee_changed': return failure('The shipping fee changed. Reload the form to see the new fee.', 409)
    case 'insufficient_balance': return failure('Your balance is too low to pay the shipping fee.', 409)
    case 'account_unavailable': return failure('Your account is unavailable for receipt creation.', 403)
    default: return failure('The receipt could not be created. Try again.', 503)
  }
}
