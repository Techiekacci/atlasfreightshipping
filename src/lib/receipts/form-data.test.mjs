import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readReceiptForm } from './form-data.ts'

const boundary = '----WebKitFormBoundaryAtlasTest'
const image = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/xJkAAAAASUVORK5CYII=', 'base64')

function receiptRequest() {
  const body = new Blob([
    `--${boundary}\r\nContent-Disposition: form-data; name="items"\r\n\r\nTest package\r\n`,
    `--${boundary}\r\nContent-Disposition: form-data; name="photo"; filename="package.png"\r\n`,
    'Content-Type: image/png\r\n\r\n',
    image,
    `\r\n--${boundary}--\r\n`,
  ])
  return new Request('http://localhost/receipts/submit', {
    method: 'POST',
    headers: { 'content-type': `multipart/form-data; boundary=${boundary}` },
    body,
  })
}

test('preserves a browser multipart boundary and the uploaded photo', async () => {
  const form = await readReceiptForm(receiptRequest(), 4096)
  assert.equal(form?.get('items'), 'Test package')
  const photo = form?.get('photo')
  assert.ok(photo instanceof File)
  assert.equal(photo.type, 'image/png')
  assert.deepEqual(Buffer.from(await photo.arrayBuffer()), image)
})

test('rejects a body beyond the configured upload limit', async () => {
  assert.equal(await readReceiptForm(receiptRequest(), 100), null)
})
