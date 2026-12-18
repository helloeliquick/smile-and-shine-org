import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
export const dynamic = 'force-dynamic'
export const fetchCache = 'force-no-store'

// Use service role key for storage operations

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File
    const section = formData.get('section') as string

    if (!file || !section) {
      return NextResponse.json(
        { error: 'File and section are required' },
        { status: 400 }
      )
    }

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: 'Invalid file type. Only JPEG, PNG, GIF, and WebP are allowed' },
        { status: 400 }
      )
    }

    // Validate file size (10MB limit)
    const maxSize = 10 * 1024 * 1024 // 10MB
    if (file.size > maxSize) {
      return NextResponse.json(
        { error: 'File too large. Maximum size is 10MB' },
        { status: 400 }
      )
    }

    // Section validation - allow any section for now
    if (!section) {
      return NextResponse.json(
        { error: 'Section is required' },
        { status: 400 }
      )
    }

    // Generate unique filename
    const timestamp = Date.now()
    const randomId = Math.random().toString(36).substring(2, 15)
    const fileName = `${section}/${section}-${timestamp}-${randomId}.${file.name.split('.').pop()}`

    // Upload to Supabase storage
    try {
      const { data, error } = await supabase.storage
        .from('landing-page-images')
        .upload(fileName, file, {
          cacheControl: '3600',
          upsert: true  // Allow upsert to avoid conflicts
        })

      if (error) {
        console.error('Storage upload error:', error)
        throw error
      }

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('landing-page-images')
        .getPublicUrl(fileName)

      return NextResponse.json({
        message: 'Image uploaded successfully',
        fileName,
        publicUrl,
        section,
        size: file.size,
        type: file.type
      })

    } catch (storageError) {
      console.error('Storage operation failed:', storageError)
      throw new Error(`Storage upload failed: ${storageError instanceof Error ? storageError.message : 'Unknown error'}`)
    }

  } catch (error) {
    console.error('Error uploading landing page image:', error)
    console.error('Full error details:', JSON.stringify(error, null, 2))
    
    // Provide more specific error messages
    if (error instanceof Error) {
      const errorMessage = error.message.toLowerCase()
      
      if (errorMessage.includes('bucket') || errorMessage.includes('storage') || errorMessage.includes('not found')) {
        return NextResponse.json({
          error: 'Storage bucket not found',
          details: 'The landing-page-images storage bucket does not exist',
          fix: 'Please run this SQL file: create-landing-page-images-storage.sql',
          test: 'Visit /api/test-storage to check storage status'
        }, { status: 500 })
      }
      
      if (errorMessage.includes('duplicate') || errorMessage.includes('already exists')) {
        return NextResponse.json({
          error: 'File with this name already exists',
          details: 'Try uploading with a different file or wait a moment and try again',
          fix: 'Choose a different image file'
        }, { status: 400 })
      }
      
      if (errorMessage.includes('permission') || errorMessage.includes('unauthorized')) {
        return NextResponse.json({
          error: 'Permission denied',
          details: 'The service role key does not have permission to upload to storage',
          fix: 'Check your SUPABASE_SERVICE_ROLE_KEY environment variable'
        }, { status: 403 })
      }
      
      if (errorMessage.includes('size') || errorMessage.includes('too large')) {
        return NextResponse.json({
          error: 'File too large',
          details: 'Maximum file size is 10MB',
          fix: 'Choose a smaller image file'
        }, { status: 400 })
      }
      
      if (errorMessage.includes('format') || errorMessage.includes('mime type')) {
        return NextResponse.json({
          error: 'Invalid file format',
          details: 'Only JPEG, PNG, GIF, and WebP images are allowed',
          fix: 'Choose a valid image file'
        }, { status: 400 })
      }
    }
    
    return NextResponse.json({
      error: 'Upload failed',
      details: error instanceof Error ? error.message : 'Unknown error occurred',
      fix: 'Please check: 1) Storage bucket exists, 2) File format is valid, 3) File size is under 10MB',
      test: 'Visit /api/test-storage to check storage status'
    }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { fileName } = await request.json()

    if (!fileName) {
      return NextResponse.json(
        { error: 'File name is required' },
        { status: 400 }
      )
    }

    // Delete from Supabase storage
    const { error } = await supabase.storage
      .from('landing-page-images')
      .remove([fileName])

    if (error) throw error

    return NextResponse.json({
      message: 'Image deleted successfully'
    })

  } catch (error) {
    console.error('Error deleting landing page image:', error)
    return NextResponse.json(
      { error: 'Failed to delete image' },
      { status: 500 }
    )
  }
}
