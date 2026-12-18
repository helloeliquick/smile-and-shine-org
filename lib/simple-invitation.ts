// Simple invitation system that works like other pages

// Generate temporary password
export function generateTempPassword(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%'
  let password = ''
  for (let i = 0; i < 12; i++) {
    password += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return password
}

// Enhanced branch admin creation that creates actual user accounts
export async function createBranchAdmin(email: string, schoolId: string, firstName: string, lastName: string, phone: string) {
  const tempPassword = generateTempPassword()
  
  try {
    // Use service role key for admin operations
    const { createClient } = await import('@supabase/supabase-js')
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )
    
    console.log('Creating branch admin with data:', { email, schoolId, firstName, lastName })
    
    // Check if user already exists
    const { data: existingUser } = await supabase
      .from('users')
      .select('email')
      .eq('email', email)
      .maybeSingle()
    
    if (existingUser) {
      return {
        success: false,
        error: 'User with this email already exists'
      }
    }
    
    // Hash the password
    const bcrypt = await import('bcryptjs')
    const passwordHash = bcrypt.hashSync(tempPassword, 10)
    
    // Create actual user account
    const { data: userData, error: userError } = await supabase
      .from('users')
      .insert({
        email,
        password_hash: passwordHash,
        first_name: firstName,
        last_name: lastName,
        phone: phone || null,
        role: 'branch_admin',
        school_id: schoolId,
        is_active: true,
        temp_password: tempPassword,
        temp_password_expires: new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 hours
      })
      .select()
      .single()
    
    if (userError) {
      console.error('Error creating user:', userError)
      return {
        success: false,
        error: 'Failed to create user account: ' + userError.message
      }
    }
    
    // Also create notification for tracking
    const notificationData = {
        user_id: userData.id,
        title: 'Branch Admin Account Created',
        message: `Branch admin account created for ${email}. Temporary password: ${tempPassword}`,
        type: 'invitation',
        metadata: {
          email,
          schoolId,
          firstName,
          lastName,
          phone,
          tempPassword,
          userId: userData.id
        }
      }
    
    const { error: notificationError } = await supabase
      .from('notifications')
      .insert(notificationData)
    
    if (notificationError) {
      console.warn('Warning: Failed to create notification:', notificationError)
      // Don't fail the operation if notification fails
    }
    
    console.log('User account created successfully:', userData)
    
    return {
      success: true,
      tempPassword,
      userId: userData.id,
      message: `Branch admin ${email} created successfully! Temp password: ${tempPassword}`
    }
  } catch (error) {
    console.error('Error creating branch admin:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to create branch admin'
    }
  }
}
