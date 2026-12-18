'use client'

import { Component, ReactNode } from 'react'
import * as Sentry from '@sentry/nextjs'

interface Props {
  children: ReactNode
  fallback?: ReactNode
}

interface State {
  hasError: boolean
  error: Error | null
  errorId: string | null
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = { hasError: false, error: null, errorId: null }
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error, errorId: null }
  }

  componentDidCatch(error: Error, errorInfo: any) {
    const errorId = crypto.randomUUID()
    this.setState({ errorId })

    console.error('[ERROR BOUNDARY] Error caught:', error)
    console.error('[ERROR BOUNDARY] Error info:', errorInfo)
    console.error('[ERROR BOUNDARY] Error ID:', errorId)

    // Log full error details to console
    console.error('[ERROR BOUNDARY] Error stack:', error.stack)
    console.error('[ERROR BOUNDARY] Component stack:', errorInfo.componentStack)

    // Send to Sentry for error tracking
    Sentry.captureException(error, {
      tags: {
        errorBoundary: 'true',
        errorId,
      },
      extra: {
        componentStack: errorInfo.componentStack,
      },
    })
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback || (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
          <div className="max-w-md w-full bg-white rounded-lg shadow-xl p-8">
            {/* Error Icon */}
            <div className="flex justify-center mb-6">
              <div className="h-16 w-16 bg-red-100 rounded-full flex items-center justify-center">
                <svg className="h-8 w-8 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
            </div>

            {/* Error Message */}
            <h2 className="text-2xl font-bold text-gray-900 mb-2 text-center">
              Something went wrong
            </h2>
            <p className="text-gray-600 text-center mb-6">
              We're sorry, but an unexpected error occurred. Our team has been notified.
            </p>

            {/* Error Details (Production-safe) */}
            {this.state.errorId && (
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-6">
                <p className="text-sm text-gray-600">
                  <span className="font-medium">Error ID:</span> {this.state.errorId}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Please reference this ID if you need to contact support.
                </p>
              </div>
            )}

            {/* Error Message (User-friendly) */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
              <p className="text-sm text-blue-700">
                <span className="font-medium">What happened:</span> {this.state.error?.message || 'An unexpected error occurred'}
              </p>
            </div>

            {/* Actions */}
            <div className="space-y-3">
              <button
                onClick={() => window.location.reload()}
                className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-4 py-3 rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 font-medium"
              >
                Reload Page
              </button>
              <button
                onClick={() => window.location.href = '/'}
                className="w-full bg-white text-gray-700 px-4 py-3 rounded-lg border border-gray-300 hover:bg-gray-50 transition-all duration-200 font-medium"
              >
                Go to Homepage
              </button>
            </div>

            {/* Support Link */}
            <p className="text-center text-sm text-gray-500 mt-6">
              Need help?{' '}
              <a href="mailto:support@eliquick.com" className="text-blue-600 hover:text-blue-700">
                Contact Support
              </a>
            </p>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}
