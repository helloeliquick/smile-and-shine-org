import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

// Compress image before upload to reduce storage and bandwidth
async function compressImage(file: File, maxWidth: number = 1200, quality: number = 0.8): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.readAsDataURL(file)
    reader.onload = (event) => {
      const img = new Image()
      img.src = event.target?.result as string
      img.onload = () => {
        const canvas = document.createElement('canvas')
        let width = img.width
        let height = img.height

        // Scale down if image is too large
        if (width > maxWidth) {
          height = (height * maxWidth) / width
          width = maxWidth
        }

        canvas.width = width
        canvas.height = height

        const ctx = canvas.getContext('2d')
        if (!ctx) {
          reject(new Error('Failed to get canvas context'))
          return
        }

        ctx.drawImage(img, 0, 0, width, height)

        canvas.toBlob(
          (blob) => {
            if (blob) {
              console.log(`Image compressed: ${(file.size / 1024).toFixed(2)}KB → ${(blob.size / 1024).toFixed(2)}KB`)
              resolve(blob)
            } else {
              reject(new Error('Failed to compress image'))
            }
          },
          'image/jpeg',
          quality
        )
      }
      img.onerror = () => reject(new Error('Failed to load image'))
    }
    reader.onerror = () => reject(new Error('Failed to read file'))
  })
}

export async function uploadImage(file: File): Promise<string> {
  try {
    // Compress image before upload
    const compressedBlob = await compressImage(file, 1200, 0.8)
    const compressedFile = new File([compressedBlob], file.name, { type: 'image/jpeg' })

    const fileExt = 'jpg'
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}.${fileExt}`
    const filePath = `${fileName}`

    const { data, error } = await supabase.storage
      .from('images')
      .upload(filePath, compressedFile)

    if (error) throw error

    const { data: { publicUrl } } = supabase.storage
      .from('images')
      .getPublicUrl(data.path)

    console.log('Image uploaded successfully:', publicUrl)
    return publicUrl
  } catch (error) {
    console.error('Error uploading image:', error)
    throw error
  }
}

export async function deleteImage(url: string): Promise<void> {
  try {
    // Extract file path from URL (remove base URL and cache-busting)
    const urlObj = new URL(url)
    const path = urlObj.pathname
    // Remove /storage/v1/object/public/images/ prefix
    const filePath = path.replace('/storage/v1/object/public/images/', '')

    const { error } = await supabase.storage
      .from('images')
      .remove([filePath])

    if (error) throw error
  } catch (error) {
    console.error('Error deleting image:', error)
    throw error
  }
}

// Get optimized image URL with Supabase transformations
export function getOptimizedImageUrl(url: string, width: number = 800, quality: number = 80): string {
  try {
    const urlObj = new URL(url)
    // Add Supabase image transformation parameters
    urlObj.searchParams.set('width', width.toString())
    urlObj.searchParams.set('quality', quality.toString())
    urlObj.searchParams.set('format', 'webp')
    return urlObj.toString()
  } catch (error) {
    console.error('Error optimizing image URL:', error)
    return url
  }
}
