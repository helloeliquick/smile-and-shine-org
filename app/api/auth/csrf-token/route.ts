import { NextRequest, NextResponse } from 'next/server'
import { createCSRFTokenEndpoint } from '@/lib/csrf-protection'
import { addSecurityHeaders } from '@/lib/security-headers'
export const dynamic = 'force-dynamic'
export const fetchCache = 'force-no-store'

export async function GET(request: NextRequest) {
  try {
    const csrfData = await createCSRFTokenEndpoint()
    
    const response = NextResponse.json({
      success: true,
      ...csrfData
    })
    
    return addSecurityHeaders(response)
  } catch (error) {
    console.error('CSRF token generation error:', error)
    const errorResponse = NextResponse.json(
      { error: 'Failed to generate CSRF token' },
      { status: 500 }
    )
    return addSecurityHeaders(errorResponse)
  }
}