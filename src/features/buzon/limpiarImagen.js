/**
 * Re-codifica una imagen en un <canvas>. Esto elimina los metadatos EXIF
 * (incluida la ubicación GPS) para no exponer dónde vive quien reporta.
 * También la reduce a un tamaño razonable.
 *
 * @param {File} file
 * @param {{ maxSize?: number, quality?: number }} [opts]
 * @returns {Promise<Blob>} JPEG sin metadatos
 */
export async function limpiarImagen(file, { maxSize = 1600, quality = 0.85 } = {}) {
  if (!file.type.startsWith('image/')) throw new Error('Solo se permiten imágenes.')

  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()

  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('No se pudo procesar la imagen.'))), 'image/jpeg', quality),
  )
}
