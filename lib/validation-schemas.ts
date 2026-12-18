/**
 * Eliquery Security: Zod Validation Schemas
 * Comprehensive input validation for all API endpoints
 */

import { z } from 'zod'

// ========================================
// AUTHENTICATION SCHEMAS
// ========================================

// Email validation with strict rules
export const emailSchema = z
  .string()
  .min(1, 'Email is required')
  .max(255, 'Email is too long')
  .email('Invalid email format')
  .toLowerCase()
  .refine(
    (email) => !email.includes('+'),
    'Email aliases (+) are not allowed'
  )
  .refine(
    (email) => {
      const domain = email.split('@')[1]
      return !['tempmail.com', 'guerrillamail.com', '10minutemail.com'].includes(domain)
    },
    'Temporary email domains are not allowed'
  )

// Password validation (enhanced)
export const passwordSchema = z
  .string()
  .min(12, 'Password must be at least 12 characters')
  .max(128, 'Password is too long')
  .refine(
    (password) => /[A-Z]/.test(password),
    'Password must contain at least one uppercase letter'
  )
  .refine(
    (password) => /[a-z]/.test(password),
    'Password must contain at least one lowercase letter'
  )
  .refine(
    (password) => /[0-9]/.test(password),
    'Password must contain at least one number'
  )
  .refine(
    (password) => /[!@#$%^&*(),.?":{}|<>]/.test(password),
    'Password must contain at least one special character'
  )
  .refine(
    (password) => !password.includes(' '),
    'Password cannot contain spaces'
  )

// Role validation
export const roleSchema = z.enum(['superadmin', 'super_admin', 'branch_admin', 'teacher', 'student', 'parent'], {
  errorMap: () => ({ message: 'Invalid role' })
})

// Login schema
export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Password is required'),
  otpCode: z.string().optional().refine(
    (val) => !val || /^\d{6}$/.test(val),
    'OTP must be 6 digits'
  )
})

// Signup schema
export const signupSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
  confirmPassword: z.string().min(1, 'Please confirm your password'),
  role: roleSchema,
  first_name: z
    .string()
    .min(1, 'First name is required')
    .max(50, 'First name is too long')
    .regex(/^[a-zA-Z\s'-]+$/, 'First name can only contain letters, spaces, hyphens, and apostrophes')
    .trim(),
  last_name: z
    .string()
    .min(1, 'Last name is required')
    .max(50, 'Last name is too long')
    .regex(/^[a-zA-Z\s'-]+$/, 'Last name can only contain letters, spaces, hyphens, and apostrophes')
    .trim(),
  phone: z
    .string()
    .optional()
    .refine(
      (val) => !val || /^\+?[\d\s-()]+$/.test(val),
      'Invalid phone number format'
    ),
  school_id: z.string().uuid('Invalid school ID').optional()
}).refine(
  (data) => data.password === data.confirmPassword,
  {
    message: 'Passwords do not match',
    path: ['confirmPassword']
  }
)

// Change password schema
export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: passwordSchema,
  confirmPassword: z.string().min(1, 'Please confirm your new password')
}).refine(
  (data) => data.newPassword === data.confirmPassword,
  {
    message: 'New passwords do not match',
    path: ['confirmPassword']
  }
).refine(
  (data) => data.currentPassword !== data.newPassword,
  {
    message: 'New password must be different from current password',
    path: ['newPassword']
  }
)

// Forgot password schema
export const forgotPasswordSchema = z.object({
  email: emailSchema
})

// Reset password schema
export const resetPasswordSchema = z.object({
  token: z.string().min(1, 'Reset token is required'),
  password: passwordSchema,
  confirmPassword: z.string().min(1, 'Please confirm your password')
}).refine(
  (data) => data.password === data.confirmPassword,
  {
    message: 'Passwords do not match',
    path: ['confirmPassword']
  }
)

// 2FA verification schema
export const twoFactorVerifySchema = z.object({
  otpCode: z
    .string()
    .min(6, 'OTP must be 6 digits')
    .max(6, 'OTP must be 6 digits')
    .regex(/^\d+$/, 'OTP must contain only numbers')
})

// ========================================
// PROFILE SCHEMAS
// ========================================

// Profile update schema
export const profileUpdateSchema = z.object({
  first_name: z
    .string()
    .min(1, 'First name is required')
    .max(50, 'First name is too long')
    .regex(/^[a-zA-Z\s'-]+$/, 'First name can only contain letters, spaces, hyphens, and apostrophes')
    .trim()
    .optional(),
  last_name: z
    .string()
    .min(1, 'Last name is required')
    .max(50, 'Last name is too long')
    .regex(/^[a-zA-Z\s'-]+$/, 'Last name can only contain letters, spaces, hyphens, and apostrophes')
    .trim()
    .optional(),
  phone: z
    .string()
    .optional()
    .refine(
      (val) => !val || /^\+?[\d\s-()]+$/.test(val),
      'Invalid phone number format'
    ),
  bio: z
    .string()
    .max(500, 'Bio is too long')
    .optional(),
  avatar_url: z
    .string()
    .url('Invalid avatar URL')
    .optional()
})

// ========================================
// STUDENT SCHEMAS
// ========================================

// Student creation schema
export const studentCreateSchema = z.object({
  user_id: z.string().uuid('Invalid user ID'),
  school_id: z.string().uuid('Invalid school ID'),
  student_id: z
    .string()
    .min(1, 'Student ID is required')
    .max(20, 'Student ID is too long')
    .regex(/^[A-Z0-9-]+$/, 'Student ID can only contain uppercase letters, numbers, and hyphens'),
  grade_level: z
    .string()
    .min(1, 'Grade level is required')
    .max(20, 'Grade level is too long'),
  enrollment_date: z
    .string()
    .datetime('Invalid enrollment date')
    .optional(),
  is_active: z.boolean().optional()
})

// Student update schema
export const studentUpdateSchema = z.object({
  grade_level: z
    .string()
    .min(1, 'Grade level is required')
    .max(20, 'Grade level is too long')
    .optional(),
  is_active: z.boolean().optional()
})

// ========================================
// TEACHER SCHEMAS
// ========================================

// Teacher creation schema
export const teacherCreateSchema = z.object({
  user_id: z.string().uuid('Invalid user ID'),
  school_id: z.string().uuid('Invalid school ID'),
  employee_id: z
    .string()
    .min(1, 'Employee ID is required')
    .max(20, 'Employee ID is too long')
    .regex(/^[A-Z0-9-]+$/, 'Employee ID can only contain uppercase letters, numbers, and hyphens'),
  subject: z
    .string()
    .min(1, 'Subject is required')
    .max(100, 'Subject is too long')
    .optional(),
  hire_date: z
    .string()
    .datetime('Invalid hire date')
    .optional(),
  is_active: z.boolean().optional()
})

// Teacher update schema
export const teacherUpdateSchema = z.object({
  subject: z
    .string()
    .min(1, 'Subject is required')
    .max(100, 'Subject is too long')
    .optional(),
  is_active: z.boolean().optional()
})

// ========================================
// SCHOOL SCHEMAS
// ========================================

// School creation schema
export const schoolCreateSchema = z.object({
  name: z
    .string()
    .min(1, 'School name is required')
    .max(200, 'School name is too long')
    .trim(),
  address: z
    .string()
    .min(1, 'Address is required')
    .max(500, 'Address is too long')
    .trim(),
  city: z
    .string()
    .min(1, 'City is required')
    .max(100, 'City is too long')
    .trim(),
  state: z
    .string()
    .min(2, 'State must be at least 2 characters')
    .max(100, 'State is too long')
    .trim(),
  country: z
    .string()
    .min(2, 'Country is required')
    .max(100, 'Country is too long')
    .trim(),
  phone: z
    .string()
    .refine(
      (val) => /^\+?[\d\s-()]+$/.test(val),
      'Invalid phone number format'
    ),
  email: emailSchema,
  website: z
    .string()
    .url('Invalid website URL')
    .optional(),
  is_active: z.boolean().optional()
})

// School update schema
export const schoolUpdateSchema = z.object({
  name: z
    .string()
    .min(1, 'School name is required')
    .max(200, 'School name is too long')
    .trim()
    .optional(),
  address: z
    .string()
    .min(1, 'Address is required')
    .max(500, 'Address is too long')
    .trim()
    .optional(),
  city: z
    .string()
    .min(1, 'City is required')
    .max(100, 'City is too long')
    .trim()
    .optional(),
  state: z
    .string()
    .min(2, 'State must be at least 2 characters')
    .max(100, 'State is too long')
    .trim()
    .optional(),
  country: z
    .string()
    .min(2, 'Country is required')
    .max(100, 'Country is too long')
    .trim()
    .optional(),
  phone: z
    .string()
    .refine(
      (val) => /^\+?[\d\s-()]+$/.test(val),
      'Invalid phone number format'
    )
    .optional(),
  email: emailSchema.optional(),
  website: z
    .string()
    .url('Invalid website URL')
    .optional(),
  is_active: z.boolean().optional()
})

// ========================================
// ASSIGNMENT SCHEMAS
// ========================================

// Assignment creation schema
export const assignmentCreateSchema = z.object({
  title: z
    .string()
    .min(1, 'Title is required')
    .max(200, 'Title is too long')
    .trim(),
  description: z
    .string()
    .max(5000, 'Description is too long')
    .optional(),
  subject: z
    .string()
    .min(1, 'Subject is required')
    .max(100, 'Subject is too long'),
  due_date: z
    .string()
    .datetime('Invalid due date'),
  points: z
    .number()
    .min(0, 'Points cannot be negative')
    .max(1000, 'Points cannot exceed 1000'),
  school_id: z.string().uuid('Invalid school ID'),
  teacher_id: z.string().uuid('Invalid teacher ID'),
  is_published: z.boolean().optional()
})

// Assignment update schema
export const assignmentUpdateSchema = z.object({
  title: z
    .string()
    .min(1, 'Title is required')
    .max(200, 'Title is too long')
    .trim()
    .optional(),
  description: z
    .string()
    .max(5000, 'Description is too long')
    .optional(),
  subject: z
    .string()
    .min(1, 'Subject is required')
    .max(100, 'Subject is too long')
    .optional(),
  due_date: z
    .string()
    .datetime('Invalid due date')
    .optional(),
  points: z
    .number()
    .min(0, 'Points cannot be negative')
    .max(1000, 'Points cannot exceed 1000')
    .optional(),
  is_published: z.boolean().optional()
})

// ========================================
// GRADE SCHEMAS
// ========================================

// Grade submission schema
export const gradeCreateSchema = z.object({
  student_id: z.string().uuid('Invalid student ID'),
  assignment_id: z.string().uuid('Invalid assignment ID'),
  score: z
    .number()
    .min(0, 'Score cannot be negative')
    .max(1000, 'Score cannot exceed 1000'),
  feedback: z
    .string()
    .max(2000, 'Feedback is too long')
    .optional(),
  graded_by: z.string().uuid('Invalid teacher ID')
})

// Grade update schema
export const gradeUpdateSchema = z.object({
  score: z
    .number()
    .min(0, 'Score cannot be negative')
    .max(1000, 'Score cannot exceed 1000')
    .optional(),
  feedback: z
    .string()
    .max(2000, 'Feedback is too long')
    .optional()
})

// ========================================
// QUERY PARAMETER SCHEMAS
// ========================================

// Pagination schema
export const paginationSchema = z.object({
  page: z
    .string()
    .optional()
    .transform((val) => val ? parseInt(val, 10) : 1)
    .pipe(z.number().int().positive()),
  limit: z
    .string()
    .optional()
    .transform((val) => val ? parseInt(val, 10) : 20)
    .pipe(z.number().int().positive().max(100))
})

// Filter schema
export const filterSchema = z.object({
  search: z.string().max(100, 'Search term is too long').optional(),
  sort_by: z.string().max(50, 'Sort field is too long').optional(),
  sort_order: z.enum(['asc', 'desc']).optional(),
  is_active: z
    .string()
    .optional()
    .transform((val) => val === 'true')
    .optional()
})

// ========================================
// HELPER FUNCTIONS
// ========================================

// Validate request body against schema
export function validateBody<T>(schema: z.ZodSchema<T>, data: unknown): {
  success: boolean
  data?: T
  errors?: z.ZodError
} {
  const result = schema.safeParse(data)
  
  if (result.success) {
    return { success: true, data: result.data }
  }
  
  return { success: false, errors: result.error }
}

// Format Zod errors for API response
export function formatZodError(error: z.ZodError): {
  field: string
  message: string
}[] {
  return error.errors.map((err) => ({
    field: err.path.join('.'),
    message: err.message
  }))
}

// Sanitize string input (basic XSS prevention)
export function sanitizeString(input: string): string {
  return input
    .replace(/[<>]/g, '') // Remove < and >
    .trim()
}

// Sanitize HTML content (for rich text editors)
export function sanitizeHTML(input: string): string {
  // Basic HTML sanitization - remove script tags and event handlers
  return input
    .replace(/<script\b[^>]*>([\s\S]*?)<\/script>/gim, '')
    .replace(/on\w+="[^"]*"/gim, '')
    .replace(/on\w+='[^']*'/gim, '')
    .replace(/javascript:/gim, '')
}