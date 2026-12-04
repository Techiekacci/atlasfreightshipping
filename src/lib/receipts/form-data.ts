export async function readReceiptForm(request: Request, maxBodyBytes: number) {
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

    // Blob's type option lowercases the boundary. Keep the header intact.
    return await new Response(new Blob(parts), { headers: { 'content-type': contentType } }).formData()
  } catch {
    return null
  } finally {
    stream.releaseLock()
  }
}
