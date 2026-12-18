'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { X, User, Mail, Phone, Building2, MessageSquare, CheckCircle, Gift } from 'lucide-react'

interface InquiryModalProps {
  isOpen: boolean
  onClose: () => void
  referralCode?: string
}

export function InquiryModal({ isOpen, onClose, referralCode: initialReferralCode = '' }: InquiryModalProps) {
  const [formData, setFormData] = useState({
    name: '',
    schoolName: '',
    email: '',
    phone: '',
    reason: '',
    referralCode: initialReferralCode
  })

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [isValidatingCode, setIsValidatingCode] = useState(false)
  const [codeValidation, setCodeValidation] = useState<{ valid: boolean; message: string } | null>(null)

  // Update referral code when prop changes
  useEffect(() => {
    if (initialReferralCode) {
      setFormData(prev => ({ ...prev, referralCode: initialReferralCode }))
      validateReferralCode(initialReferralCode)
    }
  }, [initialReferralCode])

  const validateReferralCode = async (code: string) => {
    if (!code) {
      setCodeValidation(null)
      return
    }

    setIsValidatingCode(true)
    try {
      const response = await fetch(`/api/referrals/validate?code=${code}`)
      const data = await response.json()
      
      if (response.ok && data.valid) {
        setCodeValidation({ valid: true, message: 'Valid code! You\'ll get 10% discount' })
      } else {
        setCodeValidation({ valid: false, message: 'Invalid referral code' })
      }
    } catch (error) {
      setCodeValidation({ valid: false, message: 'Error validating code' })
    } finally {
      setIsValidatingCode(false)
    }
  }

  const handleReferralCodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const code = e.target.value.toUpperCase()
    setFormData(prev => ({ ...prev, referralCode: code }))
    
    // Debounce validation
    const timeoutId = setTimeout(() => {
      validateReferralCode(code)
    }, 500)
    
    return () => clearTimeout(timeoutId)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    console.log('Submitting inquiry:', formData)

    try {
      const response = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })

      const data = await response.json()

      console.log('Response:', response.status, data)

      if (response.ok) {
        setIsSubmitting(false)
        setIsSubmitted(true)
        console.log('Inquiry submitted successfully:', data)

        // Reset form after 3 seconds
        setTimeout(() => {
          setIsSubmitted(false)
          setFormData({
            name: '',
            schoolName: '',
            email: '',
            phone: '',
            reason: '',
            referralCode: ''
          })
          onClose()
        }, 3000)
      } else {
        setIsSubmitting(false)
        console.error('Submit failed:', data)
        alert(data.error || 'Failed to submit inquiry')
      }
    } catch (error) {
      setIsSubmitting(false)
      console.error('Submit error:', error)
      alert('Failed to submit inquiry: ' + (error instanceof Error ? error.message : 'Unknown error'))
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <CardHeader className="relative">
          <Button
            variant="ghost"
            size="sm"
            className="absolute right-2 top-2"
            onClick={onClose}
          >
            <X className="w-4 h-4" />
          </Button>
          <CardTitle className="text-2xl text-center">
            Get Started with Eliquick
          </CardTitle>
          <p className="text-center text-sm text-gray-600">
            Tell us about your interest and we'll contact you
          </p>
        </CardHeader>

        <CardContent>
          {!isSubmitted ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Name */}
              <div className="space-y-2">
                <Label htmlFor="name" className="flex items-center gap-2">
                  <User className="w-4 h-4" />
                  Your Name *
                </Label>
                <Input
                  id="name"
                  placeholder="Enter your name"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  required
                />
              </div>

              {/* School Name (Optional) */}
              <div className="space-y-2">
                <Label htmlFor="schoolName" className="flex items-center gap-2">
                  <Building2 className="w-4 h-4" />
                  School Name (Optional)
                </Label>
                <Input
                  id="schoolName"
                  placeholder="Enter school name if applicable"
                  value={formData.schoolName}
                  onChange={(e) => setFormData(prev => ({ ...prev, schoolName: e.target.value }))}
                />
              </div>

              {/* Email */}
              <div className="space-y-2">
                <Label htmlFor="email" className="flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  Email Address *
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="Enter your email"
                  value={formData.email}
                  onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                  required
                />
              </div>

              {/* Phone */}
              <div className="space-y-2">
                <Label htmlFor="phone" className="flex items-center gap-2">
                  <Phone className="w-4 h-4" />
                  Phone Number *
                </Label>
                <Input
                  id="phone"
                  placeholder="Enter your phone number"
                  value={formData.phone}
                  onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                  required
                />
              </div>

              {/* Reason */}
              <div className="space-y-2">
                <Label htmlFor="reason" className="flex items-center gap-2">
                  <MessageSquare className="w-4 h-4" />
                  Why do you need Eliquick? *
                </Label>
                <Textarea
                  id="reason"
                  placeholder="Tell us about your needs and how Eliquick can help"
                  value={formData.reason}
                  onChange={(e) => setFormData(prev => ({ ...prev, reason: e.target.value }))}
                  required
                  rows={4}
                />
              </div>

              {/* Referral Code (Optional) */}
              <div className="space-y-2">
                <Label htmlFor="referralCode" className="flex items-center gap-2">
                  <Gift className="w-4 h-4 text-orange-500" />
                  Referral Code (Optional)
                  {codeValidation?.valid && (
                    <span className="text-green-600 text-sm font-medium">✓ 10% discount applied!</span>
                  )}
                </Label>
                <Input
                  id="referralCode"
                  placeholder="Enter referral code (e.g., ELIQ-ABC12)"
                  value={formData.referralCode}
                  onChange={handleReferralCodeChange}
                  className={codeValidation ? (codeValidation.valid ? 'border-green-500' : 'border-red-500') : ''}
                  maxLength={10}
                />
                {isValidatingCode && (
                  <div className="text-sm text-gray-500">Validating code...</div>
                )}
                {codeValidation && (
                  <div className={`text-sm ${codeValidation.valid ? 'text-green-600' : 'text-red-600'}`}>
                    {codeValidation.message}
                  </div>
                )}
              </div>

              {/* Submit Button */}
              <Button 
                type="submit" 
                className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white py-3 text-lg font-bold"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <div className="flex items-center justify-center">
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                    Processing...
                  </div>
                ) : (
                  'Submit Inquiry'
                )}
              </Button>

              <div className="text-center text-sm text-gray-600">
                <p>Our team will review your inquiry and contact you within 24 hours</p>
              </div>
            </form>
          ) : (
            <div className="text-center py-12">
              <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-gray-900 mb-2">
                Inquiry Submitted Successfully!
              </h3>
              <p className="text-gray-600 mb-4">
                Thank you for your interest in Eliquick!
              </p>
              <p className="text-gray-600">
                Our team will contact you within 24 hours to discuss how we can help.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
