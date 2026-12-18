import { createClient } from '@supabase/supabase-js'
import { NextRequest, NextResponse } from 'next/server'
export const dynamic = 'force-dynamic'
export const fetchCache = 'force-no-store'

export async function POST(request: NextRequest) {
  try {
    console.log('Creating Supabase Auth accounts - Simple approach')
    
    // Use service role key
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    // Just create the two known users directly
    const usersToCreate = [
      {
        email: 'admin@working.com',
        password: 'admin123',
        role: 'super_admin',
        first_name: 'Super',
        last_name: 'Admin'
      },
      {
        email: 'branch@working.com', 
        password: 'admin123',
        role: 'branch_admin',
        first_name: 'Branch',
        last_name: 'Admin'
      }
    ]

    const results = []
    
    for (const user of usersToCreate) {
      try {
        console.log(`Creating auth account for ${user.email}`)
        
        // Check if user already exists in auth
        const { data: existingUsers } = await supabase.auth.admin.listUsers()
        const existingUser = existingUsers.users.find(u => u.email === user.email)
        
        if (existingUser) {
          console.log(`User ${user.email} already exists in auth`)
          
          // Update our users table with the existing auth ID
          const { error: updateError } = await supabase
            .from('users')
            .update({ supabase_auth_id: existingUser.id })
            .eq('email', user.email)
            
          if (updateError) {
            results.push({
              email: user.email,
              success: false,
              error: `Failed to link existing auth user: ${updateError.message}`
            })
          } else {
            results.push({
              email: user.email,
              success: true,
              auth_id: existingUser.id,
              action: 'linked_existing'
            })
          }
        } else {
          // Create new auth user
          const { data: authUser, error: authError } = await supabase.auth.admin.createUser({
            email: user.email,
            password: user.password,
            email_confirm: true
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

          // Update our users table
          const { error: updateError } = await supabase
            .from('users')
            .update({ supabase_auth_id: authUser.user.id })
            .eq('email', user.email)

          if (updateError) {
            results.push({
              email: user.email,
              success: false,
              error: updateError.message
            })
          } else {
            results.push({
              email: user.email,
              success: true,
              auth_id: authUser.user.id,
              action: 'created_new'
            })
          }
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
      message: 'Supabase Auth account creation completed',
      results
    })

  } catch (error) {
    console.error('Create auth accounts error:', error)
    return NextResponse.json(
      { error: 'Internal server error', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
