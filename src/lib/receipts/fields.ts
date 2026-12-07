export const targetPhotoBytes = 150 * 1024
export const maxPhotoBytes = 300 * 1024
export const maxPhotoSide = 1200
export const photoTypes = ['image/jpeg', 'image/png', 'image/webp']
export type ShipmentService = 'shipping' | 'logistics'

export const receiptTextLimits = {
  senderName: 120,
  senderPhone: 32,
  senderAddress: 120,
  receiverName: 120,
  receiverPhone: 32,
  receiverAddress: 120,
  items: 2000,
}

export const moneyPattern = /^\d{1,12}(\.\d{1,2})?$/
export const weightPattern = /^\d{1,8}(\.\d{1,3})?$/
export const receiptIdPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

export const naira = new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN' })
