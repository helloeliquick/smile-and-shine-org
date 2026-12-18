'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { X, User, Mail, Phone, GraduationCap, CreditCard, CheckCircle, Smartphone, Building2 } from 'lucide-react'
import { supabase } from '@/lib/supabase'

interface RegistrationModalProps {
  isOpen: boolean
  onClose: () => void
}

export function RegistrationModal({ isOpen, onClose }: RegistrationModalProps) {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    grade: '',
    paymentMethod: 'mpesa',
    paymentReference: ''
  })

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [paymentMethods, setPaymentMethods] = useState([])

  // Fetch payment methods from database
  useEffect(() => {
    const fetchPaymentMethods = async () => {
      try {
        console.log('Fetching payment methods...')
        const { data, error } = await supabase
          .from('payment_methods')
          .select('*')
          .eq('is_active', true)
          .order('method_name')

        console.log('Payment methods fetch result:', { data, error })

        if (error) {
          console.error('Payment methods fetch error:', error)
          throw error
        }
        
        console.log('Setting payment methods:', data || [])
        setPaymentMethods(data || [])
      } catch (error) {
        console.error('Error fetching payment methods:', error)
      }
    }

    if (isOpen) {
      fetchPaymentMethods()
    }
  }, [isOpen])

  const grades = [
    'PP1 (Pre-Primary 1)',
    'PP2 (Pre-Primary 2)',
    'Grade 1',
    'Grade 2',
    'Grade 3',
    'Grade 4',
    'Grade 5',
    'Grade 6',
    'Grade 7',
    'Grade 8',
    'Grade 9',
    'Grade 10',
    'Grade 11',
    'Grade 12',
    'Form 3',
    'Form 4',
    'Year 1',
    'Year 2',
    'Year 3',
    'Year 4',
    'Other'
  ]

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      const response = await fetch('/api/academy-registration', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })

      const data = await response.json()

      if (response.ok) {
        setIsSubmitting(false)
        setIsSubmitted(true)

        // Reset form after 3 seconds
        setTimeout(() => {
          setIsSubmitted(false)
          setFormData({
            firstName: '',
            lastName: '',
            email: '',
            phone: '',
            grade: '',
            paymentMethod: 'mpesa',
            paymentReference: ''
          })
          onClose()
        }, 3000)
      } else {
        setIsSubmitting(false)
        alert(data.error || 'Failed to submit registration')
      }
    } catch (error) {
      setIsSubmitting(false)
      alert('Failed to submit registration')
    }
  }

  
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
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
            Join Eliquick Academy
          </CardTitle>
        </CardHeader>

        <CardContent>
          {!isSubmitted ? (
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Personal Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold flex items-center">
                  <User className="w-5 h-5 mr-2" />
                  Personal Information
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="firstName">First Name *</Label>
                    <Input
                      id="firstName"
                      placeholder="Enter your first name"
                      value={formData.firstName}
                      onChange={(e) => setFormData(prev => ({ ...prev, firstName: e.target.value }))}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="lastName">Last Name *</Label>
                    <Input
                      id="lastName"
                      placeholder="Enter your last name"
                      value={formData.lastName}
                      onChange={(e) => setFormData(prev => ({ ...prev, lastName: e.target.value }))}
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address *</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="Enter your email"
                      value={formData.email}
                      onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number *</Label>
                    <Input
                      id="phone"
                      placeholder="Enter your phone number"
                      value={formData.phone}
                      onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Academic Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold flex items-center">
                  <GraduationCap className="w-5 h-5 mr-2" />
                  Academic Information
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="grade">Grade/Class *</Label>
                    <Select value={formData.grade} onValueChange={(value) => setFormData(prev => ({ ...prev, grade: value }))}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select your grade/class" />
                      </SelectTrigger>
                      <SelectContent>
                        {grades.map((grade) => (
                          <SelectItem key={grade} value={grade}>
                            {grade}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Payment Details Display */}
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-gray-700">Payment Details</Label>
                    <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                      {paymentMethods.length === 0 ? (
                        <div className="text-sm text-gray-500">
                          Loading payment information...
                        </div>
                      ) : (
                        paymentMethods.map((method: any) => (
                          <div key={method.id} className="flex items-start space-x-3 p-2 bg-white rounded border">
                            {method.method_type === 'mobile' && <Smartphone className="h-4 w-4 text-green-600 mt-0.5" />}
                            {method.method_type === 'bank' && <Building2 className="h-4 w-4 text-blue-600 mt-0.5" />}
                            <div className="flex-1">
                              <div className="font-medium text-sm">{method.method_name}</div>
                              <div className="text-xs text-gray-600">
                                {method.method_type === 'mobile' && method.provider_name === 'Safaricom' && (
                                  <>
                                    {method.instructions?.includes('Paybill') ? (
                                      <>Paybill: {method.instructions?.match(/Paybill:\s*(\d+)/)?.[1] || 'N/A'}</>
                                    ) : (
                                      <>Till: {method.instructions?.match(/Till\s*(\d+)/)?.[1] || 'N/A'}</>
                                    )}
                                  </>
                                )}
                                {method.method_type === 'bank' && (
                                  <>
                                    {method.provider_name}
                                    {method.account_details && (
                                      <> - {method.account_details}</>
                                    )}
                                  </>
                                )}
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Payment Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold flex items-center">
                  <CreditCard className="w-5 h-5 mr-2" />
                  Payment Information
                </h3>

                <div className="space-y-2">
                  <Label htmlFor="paymentMethod">Payment Method *</Label>
                  <Select value={formData.paymentMethod} onValueChange={(value) => setFormData(prev => ({ ...prev, paymentMethod: value }))}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select payment method" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="mpesa">M-Pesa</SelectItem>
                      <SelectItem value="bank">Bank Transfer</SelectItem>
                      <SelectItem value="card">Credit/Debit Card</SelectItem>
                      <SelectItem value="paypal">PayPal</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="bg-blue-50 rounded-lg p-4">
                  <div className="text-center">
                    <div className="text-lg font-semibold text-blue-600 mb-2">
                      Payment details will be provided after submission
                    </div>
                    <div className="text-sm text-gray-600">
                      Superadmin will confirm pricing and payment instructions
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="paymentReference">Payment Reference *</Label>
                  <Input
                    id="paymentReference"
                    placeholder={
                      formData.paymentMethod === 'mpesa' 
                        ? "Enter M-Pesa transaction code" 
                        : formData.paymentMethod === 'bank'
                        ? "Enter bank reference number"
                        : "Enter transaction ID"
                    }
                    value={formData.paymentReference}
                    onChange={(e) => setFormData(prev => ({ ...prev, paymentReference: e.target.value }))}
                    required
                  />
                  <p className="text-sm text-gray-600">
                    Please complete payment first, then enter your payment reference
                  </p>
                </div>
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
                  'Submit Registration'
                )}
              </Button>

              <div className="text-center text-sm text-gray-600">
                <p>After submission, our super admin will review your registration</p>
                <p>You will receive login credentials via email within 24 hours</p>
              </div>
            </form>
          ) : (
            <div className="text-center py-12">
              <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-gray-900 mb-2">
                Registration Submitted Successfully!
              </h3>
              <p className="text-gray-600 mb-4">
                Thank you for joining Eliquick Academy!
              </p>
              <p className="text-gray-600">
                Our super admin will review your registration and send login credentials to your email within 24 hours.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
