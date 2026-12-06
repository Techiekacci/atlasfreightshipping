import 'server-only'
import { createSupabaseServiceClient } from '../supabase/server'
import { maxPhotoBytes, photoTypes } from './fields'

const bucketName = 'atlas-package-photos'

export async function checkPhoto(file: File) {
  if (file.size > maxPhotoBytes || !photoTypes.includes(file.type)) return null
  const header = Buffer.from(await file.slice(0, 12).arrayBuffer())
  if (file.type === 'image/jpeg' && header.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return 'jpg'
  if (file.type === 'image/png' && header.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) return 'png'
  if (file.type === 'image/webp' && header.toString('ascii', 0, 4) === 'RIFF' && header.toString('ascii', 8, 12) === 'WEBP') return 'webp'
  return null
}

export async function uploadReceiptPhoto(accountId: string, submissionId: string, file: File) {
  const storage = createSupabaseServiceClient().storage
  let { data: bucket } = await storage.getBucket(bucketName)
  if (!bucket) {
    await storage.createBucket(bucketName, { public: false, allowedMimeTypes: photoTypes, fileSizeLimit: maxPhotoBytes })
    const result = await storage.getBucket(bucketName)
    bucket = result.data
  }
  if (!bucket || bucket.public) return null

  const path = `${accountId}/${submissionId}/package-photo`
  const photos = storage.from(bucketName)
  const { error } = await photos.upload(path, file, { contentType: file.type, upsert: false })
  if (!error) return path
  // Reuse the same bytes on retry. A concurrent or completed receipt may already reference this path.
  const { data: existing } = await photos.download(path)
  if (existing?.size !== file.size || existing.type !== file.type) return null
  return Buffer.from(await existing.arrayBuffer()).equals(Buffer.from(await file.arrayBuffer())) ? path : null
}
