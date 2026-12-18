import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { requireAuth } from '@/lib/auth-helpers'
export const dynamic = 'force-dynamic'
export const fetchCache = 'force-no-store'

export async function POST(request: NextRequest) {
  try {
    // Authentication check - user must be authenticated
    const profile = await requireAuth()

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
    
    if (!supabaseUrl || !supabaseServiceKey) {
      console.error('Missing required environment variables')
      return NextResponse.json({ error: 'Server configuration error' }, { status: 500 })
    }

    // Use service role key for storage operations
    const supabase = createClient(
      supabaseUrl,
      supabaseServiceKey
    )

    const formData = await request.formData()
    const file = formData.get('file') as File

    if (!file) {
      return NextResponse.json(
        { error: 'File is required' },
        { status: 400 }
      )
    }

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg']
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: 'Invalid file type. Only JPEG, PNG, and WebP are allowed' },
        { status: 400 }
      )
    }

    // Validate file size (5MB limit)
    const maxSize = 5 * 1024 * 1024 // 5MB
    if (file.size > maxSize) {
      return NextResponse.json(
        { error: 'File too large. Maximum size is 5MB' },
        { status: 400 }
      )
    }

    // Generate unique filename
    const timestamp = Date.now()
    const randomString = Math.random().toString(36).substring(2, 15)
    const fileExtension = file.name.split('.').pop()
    const fileName = `open-class-thumbnails/${timestamp}-${randomString}.${fileExtension}`

    // Upload to Supabase storage
    const { data, error } = await supabase.storage
      .from('open-class-thumbnails')
      .upload(fileName, file, {
        cacheControl: '3600',
        upsert: false
      })

    if (error) {
      console.error('Supabase upload error:', error)
      // If bucket doesn't exist, try to create it
      if (error.message.includes('bucket') || error.message.includes('not found')) {
        const { error: createBucketError } = await supabase.storage.createBucket('open-class-thumbnails', {
          public: true,
          fileSizeLimit: 5242880 // 5MB
        })
        
        if (createBucketError) {
          console.error('Error creating bucket:', createBucketError)
          return NextResponse.json(
            { error: 'Storage bucket not available. Please contact administrator.' },
            { status: 500 }
          )
        }

        // Retry upload after bucket creation
        const { data: retryData, error: retryError } = await supabase.storage
          .from('open-class-thumbnails')
          .upload(fileName, file, {
            cacheControl: '3600',
            upsert: false
          })

        if (retryError) throw retryError
      } else {
        throw error
      }
    }

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from('open-class-thumbnails')
      .getPublicUrl(fileName)

    return NextResponse.json({
      message: 'Thumbnail uploaded successfully',
      fileName,
      publicUrl,
      size: file.size,
      type: file.type
    })

  } catch (error) {
    console.error('Error uploading thumbnail:', error)
    return NextResponse.json(
      { error: 'Failed to upload thumbnail' },
      { status: 500 }
    )
  }
}
