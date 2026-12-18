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
    const userId = formData.get('userId') as string

    if (!file || !userId) {
      return NextResponse.json(
        { error: 'File and userId are required' },
        { status: 400 }
      )
    }

    // Security check: users can only upload their own profile images
    if (userId !== profile.id) {
      return NextResponse.json(
        { error: 'You can only upload your own profile image' },
        { status: 403 }
      )
    }

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']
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

    // Generate unique filename with user folder
    const timestamp = Date.now()
    const fileName = `${userId}/profile-${timestamp}.${file.name.split('.').pop()}`

    // Upload to Supabase storage
    const { data, error } = await supabase.storage
      .from('profile-images')
      .upload(fileName, file, {
        cacheControl: '3600',
        upsert: true // Allow overwriting existing profile image
      })

    if (error) throw error

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from('profile-images')
      .getPublicUrl(fileName)

    // Update user's profile image URL in database
    const { error: updateError } = await supabase
      .from('profiles')
      .update({ profile_image_url: publicUrl })
      .eq('user_id', userId)

    if (updateError) {
      console.error('Error updating profile image URL:', updateError)
      // Don't fail the upload, just log the error
    }

    return NextResponse.json({
      message: 'Profile image uploaded successfully',
      fileName,
      publicUrl,
      size: file.size,
      type: file.type
    })

  } catch (error) {
    console.error('Error uploading profile image:', error)
    return NextResponse.json(
      { error: 'Failed to upload profile image' },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest) {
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

    const { fileName, userId } = await request.json()

    if (!fileName || !userId) {
      return NextResponse.json(
        { error: 'File name and userId are required' },
        { status: 400 }
      )
    }

    // Security check: users can only delete their own profile images
    if (userId !== profile.id) {
      return NextResponse.json(
        { error: 'You can only delete your own profile image' },
        { status: 403 }
      )
    }

    // Delete from Supabase storage
    const { error } = await supabase.storage
      .from('profile-images')
      .remove([fileName])

    if (error) throw error

    // Update user's profile image URL to null
    const { error: updateError } = await supabase
      .from('profiles')
      .update({ profile_image_url: null })
      .eq('user_id', userId)

    if (updateError) {
      console.error('Error removing profile image URL:', updateError)
    }

    return NextResponse.json({
      message: 'Profile image deleted successfully'
    })

  } catch (error) {
    console.error('Error deleting profile image:', error)
    return NextResponse.json(
      { error: 'Failed to delete profile image' },
      { status: 500 }
    )
  }
}
