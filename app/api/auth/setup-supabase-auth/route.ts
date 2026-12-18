import { createClient } from '@supabase/supabase-js'
import { NextRequest, NextResponse } from 'next/server'
export const dynamic = 'force-dynamic'
export const fetchCache = 'force-no-store'

export async function POST(request: NextRequest) {
  try {
    console.log('Setting up Supabase Auth for existing users')
    
    // Use service role key for admin operations
    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    // Get users that need Supabase Auth accounts
    const { data: users, error: fetchError } = await supabaseAdmin
      .from('users')
      .select('id, email, role, first_name, last_name')
      .eq('is_active', true)
      .is('supabase_auth_id', null)

    if (fetchError) {
      console.error('Error fetching users:', fetchError)
      return NextResponse.json({ error: 'Failed to fetch users', details: fetchError.message }, { status: 500 })
    }

    console.log('Found users needing auth accounts:', users?.length || 0)

    const results = []
    
    for (const user of users || []) {
      try {
        console.log(`Creating auth account for ${user.email}`)
        
        // Use the admin client to create user
        const { data: authUser, error: authError } = await supabaseAdmin.auth.admin.createUser({
          email: user.email,
          password: 'admin123',
          email_confirm: true,
          user_metadata: {
            role: user.role,
            first_name: user.first_name,
            last_name: user.last_name
          }
        })

        if (authError) {
          console.error(`Failed to create auth user for ${user.email}:`, authError)
          results.push({
            email: user.email,
            success: false,
            error: authError.message
          })
          continue
        }

        console.log(`Auth user created for ${user.email}:`, authUser.user.id)

        // Update our users table with the Supabase Auth ID
        const { error: updateError } = await supabaseAdmin
          .from('users')
          .update({ supabase_auth_id: authUser.user.id })
          .eq('id', user.id)

        if (updateError) {
          console.error(`Failed to update user ${user.email}:`, updateError)
          results.push({
            email: user.email,
            success: false,
            error: updateError.message
          })
        } else {
          console.log(`Successfully linked auth account for ${user.email}`)
          results.push({
            email: user.email,
            success: true,
            auth_id: authUser.user.id
          })
        }

      } catch (error) {
        console.error(`Error processing user ${user.email}:`, error)
        results.push({
          email: user.email,
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error'
        })
      }
    }

    return NextResponse.json({
      success: true,
      message: 'Supabase Auth account setup completed',
      results
    })

  } catch (error) {
    console.error('Setup Supabase Auth error:', error)
    return NextResponse.json(
      { error: 'Internal server error', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}

export async function GET() {
  return NextResponse.json({
    message: 'POST to setup Supabase Auth accounts for existing users',
    note: 'This will create auth accounts and link them to existing users'
  })
}
