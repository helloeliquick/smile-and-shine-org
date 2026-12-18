'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { GraduationCap, Users, Calendar, Clock, Star, CreditCard, Smartphone, Building2 } from 'lucide-react'
import { createSupabaseClient } from '@/lib/supabase-client'
import { toast } from 'sonner'

interface PaymentMethod {
  id: string
  method_name: string
  method_type: string
  provider_name: string
  account_details: string
  instructions: string
  is_active: boolean
  price: number | null
}

interface ApplicationForm {
  firstName: string
  lastName: string
  email: string
  phone: string
  message: string
  paymentMethodId: string
  paymentReference: string
}

export function JoinAcademy() {
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([])
  const [showApplicationForm, setShowApplicationForm] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [formData, setFormData] = useState<ApplicationForm>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    message: '',
    paymentMethodId: '',
    paymentReference: ''
  })

  // Fetch payment methods from database
  const fetchPaymentMethods = async () => {
    try {
      const supabase = createSupabaseClient()
      const { data, error } = await supabase
        .from('payment_methods')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false })

      if (error) throw error
      setPaymentMethods(data || [])
    } catch (error) {
      console.error('Error fetching payment methods:', error)
      // Don't show error for payment methods, just log it
    }
  }

  useEffect(() => {
    fetchPaymentMethods()
  }, [])

  // Submit application to database
  const handleApplicationSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    setIsSubmitting(true)
    try {
      const supabase = createSupabaseClient()
      
      const { data, error } = await supabase
        .from('academy_applications')
        .insert({
          first_name: formData.firstName,
          last_name: formData.lastName,
          email: formData.email,
          phone: formData.phone,
          special_interests: formData.message,
          payment_method_id: formData.paymentMethodId || null,
          payment_reference: formData.paymentReference,
          application_status: 'pending'
        })
        .select()
        .single()

      if (error) throw error

      toast.success('Application submitted successfully! We will review your application and contact you soon.')

      // Reset form
      setFormData({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        message: '',
        paymentMethodId: '',
        paymentReference: ''
      })
      
      setShowApplicationForm(false)
      
    } catch (error) {
      console.error('Error submitting application:', error)
      toast.error('Failed to submit application')
    } finally {
      setIsSubmitting(false)
    }
  }

  const getPaymentIcon = (methodType: string) => {
    switch (methodType) {
      case 'mobile': return <Smartphone className="h-5 w-5" />
      case 'bank': return <Building2 className="h-5 w-5" />
      case 'card': return <CreditCard className="h-5 w-5" />
      default: return <CreditCard className="h-5 w-5" />
    }
  }

  return (
    <section id="join-academy" className="py-16 bg-gradient-to-br from-blue-50 to-purple-50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Join Eliquick Academy</h2>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto">
            Apply for access to our comprehensive educational platform and learning resources
          </p>
        </div>

        <div className="bg-white rounded-lg p-8 max-w-4xl mx-auto shadow-sm mb-12">
          <div className="text-center mb-8">
            <GraduationCap className="h-16 w-16 text-blue-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-4">Apply for Academy Access</h3>
            <p className="text-gray-600 mb-6">
              Join our educational platform and get access to comprehensive learning resources
            </p>
            
            <Dialog open={showApplicationForm}>
              <DialogTrigger asChild>
                <Button 
                  size="lg"
                  onClick={() => {
                    setShowApplicationForm(true)
                    // Clear form data for new application
                    setFormData({
                      firstName: '',
                      lastName: '',
                      email: '',
                      phone: '',
                      message: '',
                      paymentMethodId: '',
                      paymentReference: ''
                    })
                  }}
                >
                  Apply Now
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>
                    Apply for Eliquick Academy
                  </DialogTitle>
                  <DialogDescription>
                    Complete the form below to apply for academy access
                  </DialogDescription>
                </DialogHeader>
                
                <form onSubmit={handleApplicationSubmit} className="space-y-6">
                  {/* Student Information */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold border-b pb-2">Student Information</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="firstName">First Name *</Label>
                        <Input
                          id="firstName"
                          placeholder="Enter student's first name"
                          value={formData.firstName}
                          onChange={(e) => setFormData(prev => ({ ...prev, firstName: e.target.value }))}
                          required
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="lastName">Last Name *</Label>
                        <Input
                          id="lastName"
                          placeholder="Enter student's last name"
                          value={formData.lastName}
                          onChange={(e) => setFormData(prev => ({ ...prev, lastName: e.target.value }))}
                          required
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="email">Student Email *</Label>
                        <Input
                          id="email"
                          type="email"
                          placeholder="Enter student's email"
                          value={formData.email}
                          onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                          required
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="phone">Phone *</Label>
                        <Input
                          id="phone"
                          placeholder="Enter phone number"
                          value={formData.phone}
                          onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                          required
                        />
                      </div>
                    </div>
                  </div>

                  {/* Parent/Guardian Information */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold border-b pb-2">Parent/Guardian Information</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="parentName">Parent/Guardian Name *</Label>
                        <Input
                          id="parentName"
                          placeholder="Enter parent/guardian full name"
                          value={formData.parentName}
                          onChange={(e) => setFormData(prev => ({ ...prev, parentName: e.target.value }))}
                          required
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="parentPhone">Parent Phone *</Label>
                        <Input
                          id="parentPhone"
                          placeholder="Enter parent phone number"
                          value={formData.parentPhone}
                          onChange={(e) => setFormData(prev => ({ ...prev, parentPhone: e.target.value }))}
                          required
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="parentEmail">Parent Email *</Label>
                        <Input
                          id="parentEmail"
                          type="email"
                          placeholder="Enter parent email"
                          value={formData.parentEmail}
                          onChange={(e) => setFormData(prev => ({ ...prev, parentEmail: e.target.value }))}
                          required
                        />
                      </div>
                    </div>
                  </div>

                  {/* Address Information */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold border-b pb-2">Address Information</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2 md:col-span-2">
                        <Label htmlFor="address">Street Address *</Label>
                        <Input
                          id="address"
                          placeholder="Enter street address"
                          value={formData.address}
                          onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
                          required
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="city">City *</Label>
                        <Input
                          id="city"
                          placeholder="Enter city"
                          value={formData.city}
                          onChange={(e) => setFormData(prev => ({ ...prev, city: e.target.value }))}
                          required
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="country">Country</Label>
                        <Input
                          id="country"
                          placeholder="Enter country"
                          value={formData.country}
                          onChange={(e) => setFormData(prev => ({ ...prev, country: e.target.value }))}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Additional Information */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold border-b pb-2">Additional Information (Optional)</h3>
                    <div className="space-y-2">
                      <Label htmlFor="message">Additional Message</Label>
                      <textarea
                        id="message"
                        className="w-full p-2 border rounded-md"
                        rows={3}
                        placeholder="Any additional information or questions"
                        value={formData.message}
                        onChange={(e) => setFormData(prev => ({ ...prev, message: e.target.value }))}
                      />
                    </div>
                  </div>

                  {/* Payment Method Selection */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold border-b pb-2">Payment Method</h3>
                    <div className="space-y-2">
                      <Label htmlFor="paymentMethodId">Preferred Payment Method *</Label>
                      <select
                        id="paymentMethodId"
                        className="w-full p-2 border rounded-md"
                        value={formData.paymentMethodId}
                        onChange={(e) => setFormData(prev => ({ ...prev, paymentMethodId: e.target.value }))}
                        required
                      >
                        <option value="">Select payment method...</option>
                        {paymentMethods.map((method) => (
                          <option key={method.id} value={method.id}>
                            {method.method_name} {method.price ? `- KES ${method.price.toLocaleString()}` : ''}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Payment Reference */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold border-b pb-2">Payment Reference</h3>
                    <div className="space-y-2">
                      <Label htmlFor="paymentReference">Payment Reference (M-Pesa Code, Bank Reference, etc.)</Label>
                      <Input
                        id="paymentReference"
                        placeholder="Enter payment confirmation code or reference number"
                        value={formData.paymentReference}
                        onChange={(e) => setFormData(prev => ({ ...prev, paymentReference: e.target.value }))}
                      />
                    </div>
                  </div>


                  <div className="flex justify-end space-x-2 pt-4">
                    <Button 
                      type="button" 
                      variant="outline"
                      onClick={() => setShowApplicationForm(false)}
                    >
                      Cancel
                    </Button>
                    <Button type="submit" disabled={isSubmitting}>
                      {isSubmitting ? 'Submitting...' : 'Submit Application'}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          {/* Payment Methods */}
          {paymentMethods.length > 0 && (
            <div className="border-t pt-8">
              <h4 className="text-lg font-semibold text-gray-900 mb-4 text-center">Available Payment Methods</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {paymentMethods.map((method) => (
                  <Card key={method.id} className="border-gray-200">
                    <CardContent className="p-4">
                      <div className="flex items-center mb-3">
                        {getPaymentIcon(method.method_type)}
                        <div className="ml-3">
                          <h5 className="font-medium text-gray-900">{method.method_name}</h5>
                          <p className="text-sm text-gray-600">{method.provider_name}</p>
                        </div>
                      </div>
                      <div className="text-sm text-gray-700">
                        <p className="font-medium mb-1">{method.account_details}</p>
                        {method.price && (
                          <p className="text-sm font-semibold text-green-600 mb-1">
                            Amount: KES {method.price.toLocaleString()}
                          </p>
                        )}
                        <p className="text-xs">{method.instructions}</p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Academy Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <Card className="bg-white">
            <CardContent className="p-6 text-center">
              <Users className="h-12 w-12 text-blue-600 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Expert Teachers</h3>
              <p className="text-gray-600">Learn from experienced educators dedicated to student success</p>
            </CardContent>
          </Card>

          <Card className="bg-white">
            <CardContent className="p-6 text-center">
              <Star className="h-12 w-12 text-yellow-600 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Quality Education</h3>
              <p className="text-gray-600">Comprehensive curriculum designed for academic excellence</p>
            </CardContent>
          </Card>

          <Card className="bg-white">
            <CardContent className="p-6 text-center">
              <Calendar className="h-12 w-12 text-green-600 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Flexible Schedule</h3>
              <p className="text-gray-600">Programs designed to fit different learning needs and schedules</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  )
}
