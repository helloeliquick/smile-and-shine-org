import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
export const dynamic = 'force-dynamic'
export const fetchCache = 'force-no-store'

// Use service role key for landing page settings (bypasses RLS)
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function GET(request: NextRequest) {
  try {
    const { data, error } = await supabase
      .from('landing_page_settings')
      .select('*')
      .single()

    if (error) {
      // If no settings exist, return default settings
      if (error.code === 'PGRST116') {
        return NextResponse.json(getDefaultSettings())
      }
      throw error
    }

    return NextResponse.json(data?.settings || getDefaultSettings())

  } catch (error) {
    console.error('Error fetching landing page settings:', error)
    return NextResponse.json(
      { error: 'Failed to fetch landing page settings' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const settings = await request.json()

    if (!settings) {
      return NextResponse.json(
        { error: 'Settings are required' },
        { status: 400 }
      )
    }

    // Upsert the settings
    const { data, error } = await supabase
      .from('landing_page_settings')
      .upsert({
        id: 1, // Single row for landing page settings
        settings,
        updated_at: new Date().toISOString()
      })
      .select()
      .single()

    if (error) throw error

    // Trigger real-time update event
    console.log('Landing page settings updated, dispatching event...')

    return NextResponse.json(data, { status: 201 })

  } catch (error) {
    console.error('Error saving landing page settings:', error)
    return NextResponse.json(
      { error: 'Failed to save landing page settings' },
      { status: 500 }
    )
  }
}

function getDefaultSettings() {
  return {
    // Hero Section
    heroTitle: 'One Platform.Every Learning Possibility',
    heroSubtitle: 'Unite teachers, students, and parents in one intuitive ecosystem. Manage classes, assignments, attendance, and communication seamlessly.',
    primaryButtonText: 'Start Free Trial',
    secondaryButtonText: 'Request Demo',
    youtubeDemoUrl: 'https://www.youtube.com/watch?v=demo',
    
    // Features Section
    featuresTitle: 'Powerful features for every role',
    featuresSubtitle: 'Everything you need to run your school efficiently',
    
    // Contact Information
    contactEmail: 'info@eliquick.com',
    contactPhone: '+254 726 299 422',
    contactAddress: 'Nairobi, Kenya',
    
    // Social Media
    facebookUrl: 'https://www.facebook.com/share/1TbEd4xR9C/',
    twitterUrl: 'https://x.com/eliquick03',
    linkedinUrl: 'https://www.linkedin.com/company/eliquick/',
    instagramUrl: 'https://www.instagram.com/eliquicktechnologies/',
    youtubeUrl: 'https://www.youtube.com/channel/UCyGgQvZ1WD9aPRNiqpWGwKg',
    
    // Display Settings
    showTestimonials: true,
    showPricing: true,
    showDemoSection: true,
    enableDarkMode: false,
    
    // SEO Settings
    metaTitle: 'Eliquick - Complete Ed-Tech Platform for Schools',
    metaDescription: 'Transform your school with Eliquick - the comprehensive platform for teachers, students, and parents.',
    metaKeywords: 'ed-tech, school management, online learning, education platform'
  }
}
