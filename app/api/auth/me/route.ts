import { getCurrentProfile } from '@/lib/auth-helpers'
import { createClient } from '@/lib/supabase-server'
import { NextRequest, NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'
export const fetchCache = 'force-no-store'

export async function GET(request: NextRequest) {
  try {
    // Get authenticated user's profile using centralized helper
    const profile = await getCurrentProfile()

    if (!profile) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Get role-specific profile data based on role
    let profileData = null
    let school_id = profile.school_id

    const supabase = await createClient()

    switch (profile.role) {
      case 'superadmin':
        // Super admins don't need additional profile data
        profileData = { role: profile.role }
        break

      case 'branch_admin':
        const { data: branchData } = await supabase
          .from('branch_admin_assignments')
          .select(`
            *,
            schools (
              id,
              name,
              address,
              phone,
              email
            )
          `)
          .eq('user_id', profile.id)
          .eq('is_active', true)
          .maybeSingle()

        profileData = branchData
        school_id = branchData?.school_id || profile.school_id
        break

      case 'teacher':
        const { data: teacherData } = await supabase
          .from('teachers')
          .select(`
            *,
            schools (
              id,
              name,
              address,
              phone,
              email
            )
          `)
          .eq('user_id', profile.id)
          .eq('is_active', true)
          .maybeSingle()

        profileData = teacherData
        school_id = teacherData?.school_id || profile.school_id
        break

      case 'student':
        const { data: studentData } = await supabase
          .from('students')
          .select(`
            *,
            schools (
              id,
              name,
              address,
              phone,
              email
            ),
            grades (
              id,
              name,
              level
            )
          `)
          .eq('user_id', profile.id)
          .eq('is_active', true)
          .maybeSingle()

        profileData = studentData
        school_id = studentData?.school_id || profile.school_id
        break

      case 'parent':
        const { data: parentData } = await supabase
          .from('parents')
          .select(`
            *,
            schools (
              id,
              name,
              address,
              phone,
              email
            )
          `)
          .eq('user_id', profile.id)
          .eq('is_active', true)
          .maybeSingle()

        profileData = parentData
        school_id = parentData?.school_id || profile.school_id
        break
    }

    // Get additional stats based on role
    let stats = {}

    if (profile.role === 'teacher') {
      const { data: classes } = await supabase
        .from('classes')
        .select('id')
        .eq('teacher_id', profileData?.id)

      const { data: assignments } = await supabase
        .from('assignments')
        .select('id')
        .eq('teacher_id', profileData?.id)

      stats = {
        classes_count: classes?.length || 0,
        assignments_count: assignments?.length || 0,
      }
    } else if (profile.role === 'student') {
      const { data: enrollments } = await supabase
        .from('enrollments')
        .select('id')
        .eq('student_id', profileData?.id)

      const { data: submissions } = await supabase
        .from('submissions')
        .select('id')
        .eq('student_id', profileData?.id)

      stats = {
        classes_count: enrollments?.length || 0,
        submissions_count: submissions?.length || 0,
      }
    }

    return NextResponse.json({
      success: true,
      user: {
        ...profile,
        school_id,
        profile: profileData,
        stats,
      }
    })

  } catch (error) {
    console.error('Get user error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
