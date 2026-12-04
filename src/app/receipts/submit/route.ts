import type { NextRequest } from 'next/server'
import { getActiveAccount, hasAdminMfa } from '../../../lib/auth/account'
import { field } from '../../../lib/auth/fields'
import { maxPhotoBytes, moneyPattern, receiptIdPattern, receiptTextLimits, weightPattern } from '../../../lib/receipts/fields'
import { checkPhoto, removeReceiptPhoto, uploadReceiptPhoto } from '../../../lib/receipts/photo'
import { createSupabaseServiceClient } from '../../../lib/supabase/server'

const maxBodyBytes = maxPhotoBytes + 64 * 1024

function failure(error: string, status: number) {
  return Response.json({ error }, { status })
}

async function readReceiptForm(request: Request) {
  const contentType = request.headers.get('content-type')
  if (!request.body || !contentType?.startsWith('multipart/form-data;')) return null
  const stream = request.body.getReader()
  const parts: Uint8Array<ArrayBuffer>[] = []
  let size = 0

  try {
    for (;;) {
      const { value, done } = await stream.read()
      if (done) break
      size += value.byteLength
      if (size > maxBodyBytes) {
        await stream.cancel()
        return null
      }
      parts.push(new Uint8Array(value))
    }
    return await new Response(new Blob(parts, { type: contentType })).formData()
  } catch {
    return null
  } finally {
    stream.releaseLock()
  }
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
    return failure('The package photo must be 3 MB or smaller.', 413)
  }
  const form = await readReceiptForm(request)
  if (!form) return failure('The receipt form is invalid or the package photo exceeds 3 MB.', 400)

  const id = field(form, 'submissionId')
  const fee = field(form, 'fee')
  if (!receiptIdPattern.test(id) || !moneyPattern.test(fee)) {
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
    return failure('Check the sender, receiver, package description, origin, and destination.', 400)
  }

  const weight = field(form, 'weight').trim()
  const declaredValue = field(form, 'declaredValue').trim()
  if (!weightPattern.test(weight) || Number(weight) <= 0 || !moneyPattern.test(declaredValue)) {
    return failure('Enter a positive weight and a valid declared value.', 400)
  }

  const file = form.get('photo')
  let photoPath: string | null = null
  if (file instanceof File && file.size > 0) {
    const extension = await checkPhoto(file)
    if (!extension) return failure('Use a JPEG, PNG, or WebP image of 3 MB or smaller.', 400)
    photoPath = await uploadReceiptPhoto(account.id, id, file, extension)
    if (!photoPath) return failure('The package photo could not be saved. Try again.', 503)
  }

  const result = await client.rpc('create_atlas_receipt', {
    account_id: account.id,
    submission_id: id,
    agreed_fee: Number(fee),
    details: { ...details, weight, declaredValue },
    photo_path: photoPath,
  })

  if (result.data === 'created') return Response.json(ticket, { status: 201 })

  if (result.error) {
    const receipt = await existing()
    if (receipt.data) {
      if (photoPath && receipt.data.image_url !== photoPath) await removeReceiptPhoto(photoPath)
      return Response.json(ticket)
    }
    // A database rejection rolled back. After a transport failure the write
    // may still be in flight, so keep its photo and let the same ID be retried.
    if (photoPath && /^[0-9A-Z]{5}$/.test(result.error.code)) await removeReceiptPhoto(photoPath)
    return failure('Could not confirm the receipt. Retry this form to check without paying twice.', 503)
  }

  if (photoPath) await removeReceiptPhoto(photoPath)
  switch (result.data) {
    case 'duplicate': return Response.json(ticket)
    case 'fee_changed': return failure('The shipping fee changed. Reload the form to see the new fee.', 409)
    case 'insufficient_balance': return failure('Your balance is too low to pay the shipping fee.', 409)
    case 'account_unavailable': return failure('Your account is unavailable for receipt creation.', 403)
    default: return failure('The receipt could not be created. Try again.', 503)
  }
}
