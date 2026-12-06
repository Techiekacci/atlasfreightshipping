import { maxPhotoBytes, maxPhotoSide, photoTypes, targetPhotoBytes } from './fields'

export async function preparePackagePhoto(file: File): Promise<File> {
  if (!photoTypes.includes(file.type)) throw new Error('Choose a JPG, PNG, or WebP photo.')

  const url = URL.createObjectURL(file)
  try {
    const image = new Image()
    image.src = url
    try {
      await image.decode()
    } catch {
      throw new Error('This photo could not be opened. Choose another image.')
    }

    const longestSide = Math.max(image.naturalWidth, image.naturalHeight)
    if (file.type !== 'image/png' && file.size <= targetPhotoBytes && longestSide <= maxPhotoSide) return file

    const scale = Math.min(1, maxPhotoSide / longestSide)
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale))
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale))
    const context = canvas.getContext('2d')
    if (!context) throw new Error('This browser could not prepare the photo.')
    context.fillStyle = '#fff'
    context.fillRect(0, 0, canvas.width, canvas.height)
    context.drawImage(image, 0, 0, canvas.width, canvas.height)

    let smallest: Blob | undefined
    for (const quality of [0.8, 0.7, 0.6, 0.5]) {
      const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/webp', quality))
      if (!blob || blob.type !== 'image/webp') throw new Error('This browser could not prepare a WebP photo.')
      if (!smallest || blob.size < smallest.size) smallest = blob
      if (smallest.size <= targetPhotoBytes) break
    }
    if (!smallest || smallest.size > maxPhotoBytes) throw new Error('This photo is still too large. Choose a smaller photo.')
    return new File([smallest], 'package-photo.webp', { type: smallest.type })
  } finally {
    URL.revokeObjectURL(url)
  }
}
