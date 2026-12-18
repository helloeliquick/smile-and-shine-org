// User roles
export type UserRole = 'superadmin' | 'admin' | 'teacher' | 'student' | 'parent'

// Database types
export type School = {
  id: string
  name: string
  country: string
  state: string
  address: string
  phone: string
  email: string
  subscription_plan: 'free' | 'pro' | 'enterprise'
  created_at: string
  updated_at: string
}

export type Profile = {
  id: string
  school_id: string
  user_id: string
  role: UserRole
  first_name: string
  last_name: string
  email: string
  phone: string
  avatar_url: string | null
  created_at: string
  updated_at: string
}

export type Class = {
  id: string
  school_id: string
  name: string
  grade: string
  subject: string
  teacher_id: string
  section: string
  created_at: string
  updated_at: string
}

export type Enrollment = {
  id: string
  class_id: string
  student_id: string
  joined_at: string
  status: 'active' | 'inactive'
}

export type Assignment = {
  id: string
  class_id: string
  teacher_id: string
  title: string
  description: string
  due_date: string
  created_at: string
  updated_at: string
}

export type Submission = {
  id: string
  assignment_id: string
  student_id: string
  submitted_at: string
  file_url: string | null
  grade: number | null
  feedback: string | null
  status: 'submitted' | 'graded' | 'late'
}

export type Test = {
  id: string
  class_id: string
  teacher_id: string
  title: string
  description: string
  total_marks: number
  duration_minutes: number
  scheduled_at: string
  created_at: string
  updated_at: string
}

export type TestResult = {
  id: string
  test_id: string
  student_id: string
  marks_obtained: number
  completed_at: string
}

export type Message = {
  id: string
  sender_id: string
  recipient_id: string
  content: string
  created_at: string
}

export type Notification = {
  id: string
  user_id: string
  title: string
  message: string
  read: boolean
  created_at: string
}

export type Attendance = {
  id: string
  class_id: string
  student_id: string
  date: string
  status: 'present' | 'absent' | 'late'
  created_at: string
}

// Auth types
export type AuthSession = {
  user: {
    id: string
    email: string
  }
  profile: Profile
}

export type AuthError = {
  message: string
  code?: string
}
