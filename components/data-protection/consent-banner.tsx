'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Shield, X } from 'lucide-react'

interface ConsentBannerProps {
  userId: string
  onConsentGiven?: () => void
}

export function ConsentBanner({ userId, onConsentGiven }: ConsentBannerProps) {
  const [showBanner, setShowBanner] = useState(false)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    checkConsentStatus()
  }, [userId])

  const checkConsentStatus = async () => {
    try {
      const response = await fetch(`/api/data-protection/consent?userId=${userId}`)
      const result = await response.json()
      
      if (result.success) {
        const hasDataProcessingConsent = result.data.some(
          (c: any) => c.consent_type === 'data_processing' && c.consent_given
        )
        setShowBanner(!hasDataProcessingConsent)
      }
    } catch (error) {
      console.error('Error checking consent status:', error)
    }
  }

  const handleAccept = async () => {
    setLoading(true)
    try {
      await fetch('/api/data-protection/consent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          consentType: 'data_processing',
          consentGiven: true,
          consentText: 'I consent to the processing of my personal data for educational purposes as per Kenya Data Protection Act 2019.'
        })
      })
      
      setShowBanner(false)
      onConsentGiven?.()
    } catch (error) {
      console.error('Error accepting consent:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDecline = () => {
    setShowBanner(false)
  }

  if (!showBanner) return null

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 p-4">
      <Card className="max-w-4xl mx-auto border-l-4 border-l-blue-500">
        <CardContent className="p-6">
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-4 flex-1">
              <div className="bg-blue-100 p-2 rounded-full">
                <Shield className="w-6 h-6 text-blue-600" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-lg mb-2">
                  Data Protection Consent Required
                </h3>
                <p className="text-sm text-gray-600 mb-4">
                  We process your personal data in accordance with the Kenya Data Protection Act 2019. 
                  Your data is used for educational purposes, including grade management, attendance tracking, 
                  and communication. You have the right to access, correct, or delete your data at any time.
                </p>
                <div className="flex gap-3">
                  <Button 
                    onClick={handleAccept}
                    disabled={loading}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    {loading ? 'Processing...' : 'Accept & Continue'}
                  </Button>
                  <Button 
                    variant="outline"
                    onClick={handleDecline}
                  >
                    Decline
                  </Button>
                  <Button 
                    variant="ghost"
                    size="sm"
                    onClick={() => window.open('/privacy-policy', '_blank')}
                  >
                    View Privacy Policy
                  </Button>
                </div>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleDecline}
              className="ml-2"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
