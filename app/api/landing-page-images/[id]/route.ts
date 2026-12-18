import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
export const dynamic = 'force-dynamic'
export const fetchCache = 'force-no-store'

// Use service role key for landing page images operations (bypasses RLS)

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params
    console.log('PUT request received for ID:', resolvedParams.id)
    
    const updateData = await request.json()
    console.log('Update data received:', updateData)
    
    // Extract fields with defaults for missing values
    const { 
      section, 
      position = 0, 
      title = 'Untitled', 
      description = '', 
      image_url = null, 
      image_alt = title || 'Image', 
      tier = null,
      is_active = true 
    } = updateData

    console.log('Processed update data:', {
      section,
      position,
      title,
      description,
      image_url,
      image_alt,
      tier,
      is_active
    })

    // BRUTAL: First check if the record exists with better error handling
    console.log('Looking for record with ID:', resolvedParams.id)
    
    const { data: existingRecord, error: fetchError } = await supabase
      .from('landing_page_images')
      .select('*')
      .eq('id', resolvedParams.id)
      .single()

    console.log('Fetch result:', { data: existingRecord, error: fetchError })

    if (fetchError) {
      console.log('Record not found, but will try update anyway:', fetchError)
      // BRUTAL: Don't return 404, try the update anyway
      // Some Supabase versions return error for .single() even when record exists
    } else {
      console.log('Existing record found:', existingRecord)
    }

    let data: any, error: any

    // BRUTAL: Try the update operation
    try {
      const updateData: any = {
        section,
        position,
        title,
        description,
        image_url,
        image_alt,
        is_active,
        updated_at: new Date().toISOString()
      }
      
      // Only include tier if it's provided (for backward compatibility)
      if (tier !== undefined && tier !== null && tier !== '') {
        updateData.tier = tier
      }
      
      const result = await supabase
        .from('landing_page_images')
        .update(updateData)
        .eq('id', resolvedParams.id)
        .select()
        .single()
      
      data = result.data
      error = result.error
    } catch (e) {
      console.error('Update operation exception:', e)
      error = e
    }

    if (error) {
      console.error('Update operation failed:', error)
      
      // BRUTAL FALLBACK: Try alternative update method
      console.log('Trying alternative update method...')
      
      try {
        const updateData: any = {
          section,
          position,
          title,
          description,
          image_url,
          image_alt,
          is_active,
          updated_at: new Date().toISOString()
        }
        
        // Only include tier if it's provided (for backward compatibility)
        if (tier !== undefined && tier !== null && tier !== '') {
          updateData.tier = tier
        }
        
        const fallbackResult = await supabase
          .from('landing_page_images')
          .update(updateData)
          .eq('id', resolvedParams.id)
        
        data = fallbackResult.data
        error = fallbackResult.error
        
        if (!error && data && Array.isArray(data) && data.length > 0) {
          data = data[0] // Get first record from array
        }
      } catch (fallbackError) {
        console.error('Fallback update also failed:', fallbackError)
        error = fallbackError
      }
      
      if (error) {
        throw error
      }
    }

    console.log('Update operation successful:', data)
    return NextResponse.json(data)

  } catch (error) {
    console.error('Error updating landing page image:', error)
    console.error('Error type:', typeof error)
    console.error('Error message:', error instanceof Error ? error.message : 'No message')
    console.error('Error stack:', error instanceof Error ? error.stack : 'No stack')
    console.error('Error details:', JSON.stringify(error, null, 2))
    
    // BRUTAL: Never return empty error objects
    let errorMessage = 'Failed to update landing page image'
    
    if (error instanceof Error) {
      const errorMsg = error.message.toLowerCase()
      
      if (errorMsg.includes('not found') || errorMsg.includes('uuid') || errorMsg.includes('no rows')) {
        errorMessage = 'Image not found or invalid ID'
        return NextResponse.json({ error: errorMessage }, { status: 404 })
      }
      
      if (errorMsg.includes('duplicate') || errorMsg.includes('unique')) {
        errorMessage = 'Duplicate entry - this position already exists in this section'
        return NextResponse.json({ error: errorMessage }, { status: 400 })
      }
      
      if (errorMsg.includes('null') || errorMsg.includes('not-null')) {
        errorMessage = 'Required fields are missing'
        return NextResponse.json({ error: errorMessage }, { status: 400 })
      }
      
      if (errorMsg.includes('permission') || errorMsg.includes('unauthorized')) {
        errorMessage = 'Permission denied'
        return NextResponse.json({ error: errorMessage }, { status: 403 })
      }
      
      // Use the actual error message if available
      errorMessage = error.message
    }
    
    // FINAL BRUTAL FALLBACK: Never ever return empty error object
    const finalErrorMessage = errorMessage || 'Update failed - check all fields and try again'
    const finalErrorDetails = error instanceof Error ? error.message : 'No error details available'
    
    return NextResponse.json(
      { 
        error: finalErrorMessage,
        details: finalErrorDetails,
        timestamp: new Date().toISOString(),
        requestId: Math.random().toString(36).substring(7)
      },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params
    console.log('DELETE request received for ID:', resolvedParams.id)
    
    // First check if the record exists
    const { data: existingRecord, error: fetchError } = await supabase
      .from('landing_page_images')
      .select('id')
      .eq('id', resolvedParams.id)
      .single()

    if (fetchError) {
      console.log('Record not found:', fetchError)
      return NextResponse.json(
        { error: 'Image not found or invalid ID' },
        { status: 404 }
      )
    }

    console.log('Record found, proceeding with deletion:', existingRecord)

    // Delete the record
    const { error } = await supabase
      .from('landing_page_images')
      .delete()
      .eq('id', resolvedParams.id)

    if (error) {
      console.error('Delete operation failed:', error)
      throw error
    }

    console.log('Delete operation successful')
    return NextResponse.json({ message: 'Landing page image deleted successfully' })

  } catch (error) {
    console.error('Error deleting landing page image:', error)
    
    // Provide more specific error messages
    if (error instanceof Error) {
      const errorMessage = error.message.toLowerCase()
      
      if (errorMessage.includes('not found') || errorMessage.includes('uuid') || errorMessage.includes('no rows')) {
        return NextResponse.json(
          { error: 'Image not found or invalid ID' },
          { status: 404 }
        )
      }
      
      if (errorMessage.includes('foreign key') || errorMessage.includes('constraint')) {
        return NextResponse.json(
          { error: 'Cannot delete image: it may be referenced by other records' },
          { status: 400 }
        )
      }
    }
    
    return NextResponse.json(
      { 
        error: 'Failed to delete landing page image. Please check if the image exists and try again.',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}
