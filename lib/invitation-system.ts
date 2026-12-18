// Generate temporary password
export function generateTempPassword(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%'
  let password = ''
  for (let i = 0; i < 12; i++) {
    password += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return password
}

// Invite Branch Admin
export async function inviteBranchAdmin(email: string, schoolId: string, invitedBy: string) {
  const tempPassword = generateTempPassword()
  
  try {
    // Create Supabase client dynamically
    const { createClient } = await import('@supabase/supabase-js')
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    )
    
    console.log('Inviting branch admin with Supabase client created')
    
    // Create auth user
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email,
      password: tempPassword,
      email_confirm: true,
    })

    if (authError) throw authError
    if (!authData.user) throw new Error('Failed to create auth user')

    // Create user profile
    const { error: profileError } = await supabase
      .from('users')
      .insert({
        id: authData.user.id,
        email,
        password_hash: '', // Will be set when they change password
        role: 'branch_admin',
        first_name: '',
        last_name: '',
        phone: '',
        is_active: true,
      })

    if (profileError) throw profileError

    // Create assignment
    const { error: assignmentError } = await supabase
      .from('branch_admin_assignments')
      .insert({
        user_id: authData.user.id,
        school_id: schoolId,
        assigned_by: invitedBy,
        is_active: true,
      })

    if (assignmentError) throw assignmentError

    // Create notification
    await supabase
      .from('notifications')
      .insert({
        user_id: authData.user.id,
        title: 'Welcome to EliQuick!',
        message: `You've been invited to manage a school. Your temporary password is: ${tempPassword}. Click here to set your password: ${process.env.NEXT_PUBLIC_APP_URL}/invite-accept?email=${email}`,
        type: 'invitation',
      })

    return {
      success: true,
      tempPassword,
      userId: authData.user.id
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to invite user'
    }
  }
}

// Invite Teacher
export async function inviteTeacher(email: string, schoolId: string, invitedBy: string, teacherData: any) {
  const tempPassword = generateTempPassword()
  
  try {
    // Create auth user
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email,
      password: tempPassword,
      email_confirm: true,
    })

    if (authError) throw authError
    if (!authData.user) throw new Error('Failed to create auth user')

    // Create user profile
    const { error: profileError } = await supabase
      .from('users')
      .insert({
        id: authData.user.id,
        email,
        password_hash: '',
        role: 'teacher',
        first_name: teacherData.firstName || '',
        last_name: teacherData.lastName || '',
        phone: teacherData.phone || '',
        is_active: true,
      })

    if (profileError) throw profileError

    // Create teacher profile
    const { error: teacherError } = await supabase
      .from('teachers')
      .insert({
        user_id: authData.user.id,
        school_id: schoolId,
        employee_id: teacherData.employeeId || '',
        qualification: teacherData.qualification || '',
        experience_years: teacherData.experience || 0,
        subjects: teacherData.subjects || [],
        is_active: true,
      })

    if (teacherError) throw teacherError

    // Create notification
    await supabase
      .from('notifications')
      .insert({
        user_id: authData.user.id,
        title: 'Welcome to EliQuick!',
        message: `You've been invited to teach at a school. Your temporary password is: ${tempPassword}. Set your password here: ${process.env.NEXT_PUBLIC_APP_URL}/invite-accept?email=${email}`,
        type: 'invitation',
      })

    return {
      success: true,
      tempPassword,
      userId: authData.user.id
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to invite teacher'
    }
  }
}

// Similar functions for students and parents...
export async function inviteStudent(email: string, schoolId: string, gradeId: string, invitedBy: string, studentData: any) {
  const tempPassword = generateTempPassword()
  
  try {
    // Create auth user
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email,
      password: tempPassword,
      email_confirm: true,
    })

    if (authError) throw authError
    if (!authData.user) throw new Error('Failed to create auth user')

    // Create user profile
    const { error: profileError } = await supabase
      .from('users')
      .insert({
        id: authData.user.id,
        email,
        password_hash: '',
        role: 'student',
        first_name: studentData.firstName || '',
        last_name: studentData.lastName || '',
        phone: studentData.phone || '',
        is_active: true,
      })

    if (profileError) throw profileError

    // Create student profile
    const { error: studentError } = await supabase
      .from('students')
      .insert({
        user_id: authData.user.id,
        school_id: schoolId,
        grade_id: gradeId,
        parent_id: studentData.parentId || null,
        student_id: studentData.studentId || '',
        date_of_birth: studentData.dateOfBirth || null,
        gender: studentData.gender || '',
        address: studentData.address || '',
        is_active: true,
      })

    if (studentError) throw studentError

    // Create notification
    await supabase
      .from('notifications')
      .insert({
        user_id: authData.user.id,
        title: 'Welcome to EliQuick!',
        message: `You've been enrolled as a student. Your temporary password is: ${tempPassword}. Set your password here: ${process.env.NEXT_PUBLIC_APP_URL}/invite-accept?email=${email}`,
        type: 'invitation',
      })

    return {
      success: true,
      tempPassword,
      userId: authData.user.id
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to invite student'
    }
  }
}
