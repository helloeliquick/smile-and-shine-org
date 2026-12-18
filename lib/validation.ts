// Validation utilities for API routes

export function validateSchoolId(profile: any) {
  if (!profile.school_id) {
    throw new Error('school_id is required')
  }
}

export function validateEmail(profile: any) {
  if (!profile.email) {
    throw new Error('email is required')
  }
}

export function validateProfile(profile: any) {
  validateEmail(profile)
  validateSchoolId(profile)
}
