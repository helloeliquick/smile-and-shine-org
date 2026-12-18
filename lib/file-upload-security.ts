/**
 * Eliquery Security: File Upload Security
 * Secure file upload handling with validation and sanitization
 */

// ========================================
// FILE TYPE VALIDATION
// ========================================

/**
 * Allowed MIME types for file uploads
 */
export const ALLOWED_MIME_TYPES = [
  // Images
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/gif',
  'image/webp',
  'image/svg+xml',
  
  // Documents
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  
  // Text
  'text/plain',
  'text/csv',
  'text/markdown',
  
  // Archives
  'application/zip',
  'application/x-zip-compressed',
]

/**
 * Allowed file extensions
 */
export const ALLOWED_EXTENSIONS = [
  // Images
  '.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg',
  
  // Documents
  '.pdf', '.doc', '.docx', '.xls', '.xlsx', '.ppt', '.pptx',
  
  // Text
  '.txt', '.csv', '.md',
  
  // Archives
  '.zip',
]

/**
 * Maximum file sizes (in bytes)
 */
export const MAX_FILE_SIZES = {
  image: 5 * 1024 * 1024, // 5MB
  document: 10 * 1024 * 1024, // 10MB
  archive: 50 * 1024 * 1024, // 50MB
  default: 5 * 1024 * 1024, // 5MB
}

/**
 * Check if MIME type is allowed
 */
export function isAllowedMimeType(mimeType: string): boolean {
  return ALLOWED_MIME_TYPES.includes(mimeType.toLowerCase())
}

/**
 * Check if file extension is allowed
 */
export function isAllowedExtension(filename: string): boolean {
  const ext = filename.toLowerCase().substring(filename.lastIndexOf('.'))
  return ALLOWED_EXTENSIONS.includes(ext)
}

/**
 * Get file extension from filename
 */
export function getFileExtension(filename: string): string {
  return filename.toLowerCase().substring(filename.lastIndexOf('.'))
}

/**
 * Get file category based on MIME type
 */
export function getFileCategory(mimeType: string): 'image' | 'document' | 'archive' | 'default' {
  if (mimeType.startsWith('image/')) {
    return 'image'
  }
  if (mimeType.includes('pdf') || mimeType.includes('word') || mimeType.includes('excel') || mimeType.includes('powerpoint')) {
    return 'document'
  }
  if (mimeType.includes('zip') || mimeType.includes('archive')) {
    return 'archive'
  }
  return 'default'
}

// ========================================
// FILE SIZE VALIDATION
// ========================================

/**
 * Check if file size is within limits
 */
export function isFileSizeValid(fileSize: number, mimeType: string): boolean {
  const category = getFileCategory(mimeType)
  const maxSize = MAX_FILE_SIZES[category] || MAX_FILE_SIZES.default
  return fileSize <= maxSize
}

/**
 * Format file size for display
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes'
  
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
}

// ========================================
// FILENAME SANITIZATION
// ========================================

/**
 * Sanitize filename for secure storage
 */
export function sanitizeFilename(filename: string): string {
  // Remove path components
  let sanitized = filename.replace(/^.*[\\\/]/, '')
  
  // Remove null bytes
  sanitized = sanitized.replace(/\0/g, '')
  
  // Remove control characters
  sanitized = sanitized.replace(/[\x00-\x1F\x7F]/g, '')
  
  // Remove dangerous characters
  sanitized = sanitized.replace(/[<>:"|?*]/g, '')
  
  // Replace spaces with underscores
  sanitized = sanitized.replace(/\s+/g, '_')
  
  // Remove leading/trailing dots and spaces
  sanitized = sanitized.replace(/^[\.\s]+|[\.\s]+$/g, '')
  
  // Limit length
  sanitized = sanitized.substring(0, 255)
  
  // If empty, use default
  return sanitized || 'unnamed_file'
}

/**
 * Generate safe filename with timestamp
 */
export function generateSafeFilename(originalName: string): string {
  const sanitized = sanitizeFilename(originalName)
  const ext = getFileExtension(sanitized)
  const nameWithoutExt = sanitized.substring(0, sanitized.lastIndexOf(ext))
  const timestamp = Date.now()
  const random = Math.random().toString(36).substring(2, 8)
  
  return `${nameWithoutExt}_${timestamp}_${random}${ext}`
}

// ========================================
// FILE CONTENT VALIDATION
// ========================================

/**
 * Read file as ArrayBuffer
 */
export async function readFileAsArrayBuffer(file: File): Promise<ArrayBuffer> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as ArrayBuffer)
    reader.onerror = () => reject(new Error('Failed to read file'))
    reader.readAsArrayBuffer(file)
  })
}

/**
 * Get file signature (magic bytes)
 */
export function getFileSignature(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer)
  const signature = Array.from(bytes.slice(0, 8))
    .map(b => b.toString(16).padStart(2, '0'))
    .join(' ')
  return signature
}

/**
 * Validate file signature matches MIME type
 */
export function validateFileSignature(file: File): boolean {
  // This is a simplified version - in production, use a library like file-type
  // For now, we'll do basic checks
  
  const commonSignatures: { [key: string]: string[] } = {
    'image/jpeg': ['ff d8 ff'],
    'image/png': ['89 50 4e 47'],
    'image/gif': ['47 49 46 38'],
    'image/webp': ['52 49 46 46'],
    'application/pdf': ['25 50 44 46'],
  }
  
  const mimeType = file.type.toLowerCase()
  const expectedSignatures = commonSignatures[mimeType]
  
  if (!expectedSignatures) {
    // If we don't have signature data for this type, allow it
    return true
  }
  
  // Read file signature
  return readFileAsArrayBuffer(file)
    .then(buffer => {
      const signature = getFileSignature(buffer)
      return expectedSignatures.some(sig => signature.startsWith(sig))
    })
    .catch(() => false)
}

// ========================================
// IMAGE VALIDATION
// ========================================

/**
 * Validate image dimensions
 */
export async function validateImageDimensions(
  file: File,
  maxWidth?: number,
  maxHeight?: number
): Promise<{ valid: boolean; width?: number; height?: number; error?: string }> {
  if (!file.type.startsWith('image/')) {
    return { valid: false, error: 'File is not an image' }
  }
  
  return new Promise((resolve) => {
    const img = new Image()
    const url = URL.createObjectURL(file)
    
    img.onload = () => {
      URL.revokeObjectURL(url)
      
      const { width, height } = img
      
      if (maxWidth && width > maxWidth) {
        resolve({
          valid: false,
          width,
          height,
          error: `Image width exceeds maximum of ${maxWidth}px`
        })
        return
      }
      
      if (maxHeight && height > maxHeight) {
        resolve({
          valid: false,
          width,
          height,
          error: `Image height exceeds maximum of ${maxHeight}px`
        })
        return
      }
      
      resolve({ valid: true, width, height })
    }
    
    img.onerror = () => {
      URL.revokeObjectURL(url)
      resolve({ valid: false, error: 'Failed to load image' })
    }
    
    img.src = url
  })
}

/**
 * Resize image to maximum dimensions
 */
export async function resizeImage(
  file: File,
  maxWidth: number,
  maxHeight: number,
  quality: number = 0.9
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    const url = URL.createObjectURL(file)
    
    img.onload = () => {
      URL.revokeObjectURL(url)
      
      const canvas = document.createElement('canvas')
      let { width, height } = img
      
      // Calculate new dimensions while maintaining aspect ratio
      if (width > maxWidth || height > maxHeight) {
        const ratio = Math.min(maxWidth / width, maxHeight / height)
        width *= ratio
        height *= ratio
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
            resolve(blob)
          } else {
            reject(new Error('Failed to create blob'))
          }
        },
        file.type,
        quality
      )
    }
    
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('Failed to load image'))
    }
    
    img.src = url
  })
}

// ========================================
// COMPREHENSIVE FILE VALIDATION
// ========================================

export interface FileValidationResult {
  valid: boolean
  error?: string
  sanitizedFilename?: string
  fileSize?: string
}

/**
 * Comprehensive file validation
 */
export async function validateFile(
  file: File,
  options: {
    allowedTypes?: string[]
    allowedExtensions?: string[]
    maxSize?: number
    validateSignature?: boolean
    maxWidth?: number
    maxHeight?: number
  } = {}
): Promise<FileValidationResult> {
  const {
    allowedTypes = ALLOWED_MIME_TYPES,
    allowedExtensions = ALLOWED_EXTENSIONS,
    maxSize,
    validateSignature = true,
    maxWidth,
    maxHeight
  } = options
  
  // Check MIME type
  if (!isAllowedMimeType(file.type)) {
    return {
      valid: false,
      error: `File type ${file.type} is not allowed`
    }
  }
  
  // Check extension
  if (!isAllowedExtension(file.name)) {
    return {
      valid: false,
      error: `File extension is not allowed`
    }
  }
  
  // Check file size
  const category = getFileCategory(file.type)
  const maxFileSize = maxSize || MAX_FILE_SIZES[category] || MAX_FILE_SIZES.default
  
  if (file.size > maxFileSize) {
    return {
      valid: false,
      error: `File size exceeds maximum of ${formatFileSize(maxFileSize)}`
    }
  }
  
  // Validate file signature
  if (validateSignature) {
    const signatureValid = await validateFileSignature(file)
    if (!signatureValid) {
      return {
        valid: false,
        error: 'File signature does not match declared type'
      }
    }
  }
  
  // Validate image dimensions if it's an image
  if (file.type.startsWith('image/') && (maxWidth || maxHeight)) {
    const dimensionValidation = await validateImageDimensions(file, maxWidth, maxHeight)
    if (!dimensionValidation.valid) {
      return {
        valid: false,
        error: dimensionValidation.error
      }
    }
  }
  
  // Sanitize filename
  const sanitizedFilename = generateSafeFilename(file.name)
  
  return {
    valid: true,
    sanitizedFilename,
    fileSize: formatFileSize(file.size)
  }
}

// ========================================
// MULTIPLE FILE VALIDATION
// ========================================

/**
 * Validate multiple files
 */
export async function validateMultipleFiles(
  files: File[],
  options: {
    maxFiles?: number
    allowedTypes?: string[]
    allowedExtensions?: string[]
    maxSize?: number
    totalMaxSize?: number
  } = {}
): Promise<{
  valid: boolean
  errors: string[]
  sanitizedFilenames: string[]
}> {
  const {
    maxFiles = 10,
    totalMaxSize = 100 * 1024 * 1024, // 100MB
    ...fileOptions
  } = options
  
  const errors: string[] = []
  const sanitizedFilenames: string[] = []
  
  // Check file count
  if (files.length > maxFiles) {
    errors.push(`Maximum ${maxFiles} files allowed`)
    return { valid: false, errors, sanitizedFilenames }
  }
  
  // Check total size
  const totalSize = files.reduce((sum, file) => sum + file.size, 0)
  if (totalSize > totalMaxSize) {
    errors.push(`Total file size exceeds ${formatFileSize(totalMaxSize)}`)
    return { valid: false, errors, sanitizedFilenames }
  }
  
  // Validate each file
  for (const file of files) {
    const validation = await validateFile(file, fileOptions)
    
    if (!validation.valid) {
      errors.push(`${file.name}: ${validation.error}`)
    } else {
      sanitizedFilenames.push(validation.sanitizedFilename || file.name)
    }
  }
  
  return {
    valid: errors.length === 0,
    errors,
    sanitizedFilenames
  }
}

// ========================================
// VIRUS SCANNING INTEGRATION
// ========================================

/**
 * Placeholder for virus scanning integration
 * In production, integrate with a service like ClamAV, VirusTotal, or AWS Macie
 */
export async function scanForMalware(file: File): Promise<{
  clean: boolean
  threat?: string
}> {
  // Placeholder - implement actual virus scanning in production
  // This could integrate with:
  // - ClamAV (self-hosted)
  // - VirusTotal API
  // - AWS Macie
  // - Google Cloud Virus Scanning
  
  return { clean: true }
}