export const stages = ['pending', 'picked_up', 'in_transit', 'out_for_delivery', 'delivered'] as const
export type ShipmentStage = typeof stages[number]

export const stageLabels: Record<ShipmentStage, string> = {
  pending: 'Pending',
  picked_up: 'Picked up',
  in_transit: 'In transit',
  out_for_delivery: 'Out for delivery',
  delivered: 'Delivered',
}

export function isStage(value: string): value is ShipmentStage {
  return stages.some(stage => stage === value)
}

export const trackingPattern = /^AFS-[A-Z0-9]{8}$/

const dateTime = new Intl.DateTimeFormat('en-NG', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Africa/Lagos' })
const dateOnly = new Intl.DateTimeFormat('en-NG', { dateStyle: 'medium', timeZone: 'Africa/Lagos' })

export function shipmentDate(value: string, includeTime = false) {
  return (includeTime ? dateTime : dateOnly).format(new Date(value))
}
