import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
export const dynamic = 'force-dynamic'
export const fetchCache = 'force-no-store'

// Use service role key for landing page images operations (bypasses RLS)
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const section = searchParams.get('section')

    let query = supabase
      .from('landing_page_images')
      .select('*')
      .eq('is_active', true)
      .order('position', { ascending: true })

    if (section) {
      query = query.eq('section', section)
    }

    const { data, error } = await query

    if (error) throw error

    return NextResponse.json(data || [])

  } catch (error) {
    console.error('Error fetching landing page images:', error)
    return NextResponse.json(
      { error: 'Failed to fetch landing page images' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const { section, position, title, description, image_url, image_alt, tier } = await request.json()

    if (!section) {
      return NextResponse.json(
        { error: 'Section is required' },
        { status: 400 }
      )
    }

    // Title is optional for logo and hero sections
    const titleOptionalSections = ['logo', 'hero']
    if (!title && !titleOptionalSections.includes(section)) {
      return NextResponse.json(
        { error: 'Title is required for this section' },
        { status: 400 }
      )
    }

    const { data, error } = await supabase
      .from('landing_page_images')
      .insert({
        section,
        position: position || 0,
        title,
        description,
        image_url: image_url || null,
        image_alt: image_alt || title,
        tier: tier || null,
        is_active: true
      })
      .select()
      .single()

    if (error) throw error

    return NextResponse.json(data, { status: 201 })

  } catch (error) {
    console.error('Error creating landing page image:', error)
    
    // BRUTAL: Never return empty error objects
    let errorMessage = 'Failed to create landing page image'
    
    if (error instanceof Error) {
      const errorMsg = error.message.toLowerCase()
      
      if (errorMsg.includes('duplicate') || errorMsg.includes('unique')) {
        errorMessage = 'Duplicate entry - this position already exists in this section'
        return NextResponse.json({ error: errorMessage }, { status: 400 })
      }
      
      if (errorMsg.includes('null') || errorMsg.includes('not-null')) {
        errorMessage = 'Required fields are missing'
        return NextResponse.json({ error: errorMessage }, { status: 400 })
      }
      
      if (errorMsg.includes('table') || errorMsg.includes('relation')) {
        errorMessage = 'Database table not found - run SQL files'
        return NextResponse.json({ error: errorMessage }, { status: 500 })
      }
      
      if (errorMsg.includes('permission') || errorMsg.includes('unauthorized')) {
        errorMessage = 'Permission denied'
        return NextResponse.json({ error: errorMessage }, { status: 403 })
      }
      
      // Use the actual error message if available
      errorMessage = error.message
    }
    
    // NEVER return empty error object
    return NextResponse.json(
      { 
        error: errorMessage || 'Unknown error occurred while creating image',
        details: error instanceof Error ? error.message : 'No details available'
      },
      { status: 500 }
    )
  }
}
