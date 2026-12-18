'use client'

import { useState, useEffect, useRef } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { DollarSign, FileText, Award, Clock, ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react'
import { createClient } from '@supabase/supabase-js'
import { toast } from 'sonner'

interface ProfessionalExam {
  id: string
  exam_name: string
  abbreviation: string
  description: string | null
  price: number
  currency: string
  exam_body: string
  exam_types: string[]
  is_active: boolean
  pending_requests: number
}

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

interface ExamApplication {
  examId: string
  firstName: string
  lastName: string
  email: string
  phone: string
  message: string
  paymentMethodId: string
  paymentReference: string
}

export function ProfessionalExamsCarousel() {
  const [exams, setExams] = useState<ProfessionalExam[]>([])
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedExam, setSelectedExam] = useState<ProfessionalExam | null>(null)
  const [showApplicationForm, setShowApplicationForm] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [firstRowScroll, setFirstRowScroll] = useState(0)
  const [secondRowScroll, setSecondRowScroll] = useState(0)
  const [firstRowPaused, setFirstRowPaused] = useState(false)
  const [secondRowPaused, setSecondRowPaused] = useState(false)
  const firstRowRef = useRef<HTMLDivElement>(null)
  const secondRowRef = useRef<HTMLDivElement>(null)

  const [applicationData, setApplicationData] = useState<ExamApplication>({
    examId: '',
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
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
      const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''

      if (!supabaseUrl || !supabaseKey) {
        console.error('Supabase environment variables not set')
        setPaymentMethods([])
        return
      }

      const supabase = createClient(supabaseUrl, supabaseKey)

      const { data, error } = await supabase
        .from('payment_methods')
        .select('*')
        .eq('is_active', true)
        .order('method_name')

      if (error) {
        console.error('Database error fetching payment methods:', error.message)
        setPaymentMethods([])
      } else {
        setPaymentMethods(data || [])
      }
    } catch (error) {
      console.error('Error fetching payment methods:', error)
      setPaymentMethods([])
    }
  }

  // Fetch exams from database
  useEffect(() => {
    const fetchExams = async () => {
      try {
        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
        const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''

        if (!supabaseUrl || !supabaseKey) {
          console.error('Supabase environment variables not set')
          setExams([])
          setLoading(false)
          return
        }

        const supabase = createClient(supabaseUrl, supabaseKey)

        const { data, error } = await supabase
          .from('professional_exams')
          .select('*')
          .eq('is_active', true)
          .order('exam_name')

        if (error) {
          console.error('Database error fetching exams:', error.message)
          setExams([])
        } else {
          setExams(data || [])
        }
      } catch (error) {
        console.error('Error fetching exams:', error)
        setExams([])
      } finally {
        setLoading(false)
      }
    }

    fetchExams()
    fetchPaymentMethods()
  }, [])

  // Handle exam join submission
  const handleApplicationSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!selectedExam) {
      toast.error('Please select an exam first')
      return
    }

    // Basic validation
    if (!applicationData.firstName || !applicationData.lastName || !applicationData.email || !applicationData.phone) {
      toast.error('Please fill in all required fields')
      return
    }

    console.log('Submitting join request:', {
      examId: selectedExam.id,
      examName: selectedExam.exam_name,
      formData: applicationData
    })

    setIsSubmitting(true)
    try {
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
      const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''
      
      if (!supabaseUrl || !supabaseKey) {
        toast.error('Database connection error. Please try again later.')
        setIsSubmitting(false)
        return
      }
      
      const supabase = createClient(supabaseUrl, supabaseKey)

      const { data, error } = await supabase
        .from('professional_exam_registrations')
        .insert({
          exam_id: selectedExam.id,
          student_name: `${applicationData.firstName} ${applicationData.lastName}`,
          email: applicationData.email,
          phone: applicationData.phone,
          special_requirements: applicationData.message,
          payment_method: applicationData.paymentReference,
          exam_type: selectedExam.exam_types[0] || 'General', // Use first exam type or default
          registration_status: 'pending'
        })
        .select()
        .single()

      if (error) {
        console.error('Database error:', error)
        console.error('Error type:', typeof error)
        console.error('Error message:', error.message)
        console.error('Error code:', error.code)
        console.error('Error details:', error.details)
        console.error('Error hint:', error.hint)
        throw error
      }

      console.log('Application submitted successfully:', data)
      toast.success(`Joined ${selectedExam?.exam_name || 'professional exam'}! Login credentials have been sent to your email. Please check your email inbox (including spam folder) for your account details.`)
      
      // Reset form
      setApplicationData({
        examId: '',
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        message: '',
        paymentMethodId: '',
        paymentReference: ''
      })
      
      setShowApplicationForm(false)
      setSelectedExam(null)
      
    } catch (error) {
      console.error('Error submitting application:', error)
      toast.error('Failed to join')
    } finally {
      setIsSubmitting(false)
    }
  }

  // Handle exam selection
  const handleExamSelect = (exam: ProfessionalExam) => {
    setSelectedExam(exam)
    setApplicationData({
      examId: exam.id,
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      currentInstitution: '',
      message: '',
      paymentMethodId: '',
      paymentReference: ''
    })
    setShowApplicationForm(true)
  }

  if (loading) {
    return (
      <section className="py-16 overflow-hidden" style={{ background: 'linear-gradient(135deg, #F0F7FF 0%, #FFFFFF 50%, #F5F3FF 100%)' }}>
        <div className="container mx-auto px-4">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#2457D6] mx-auto"></div>
            <p className="mt-4 text-[#64748B]">Loading professional exams...</p>
          </div>
        </div>
      </section>
    )
  }

  // Split exams into two rows
  const midPoint = Math.ceil(exams.length / 2)
  const firstRowExams = exams.slice(0, midPoint)
  const secondRowExams = exams.slice(midPoint)

  return (
    <section className="py-16 overflow-hidden" style={{ background: 'linear-gradient(135deg, #F0F7FF 0%, #FFFFFF 50%, #F5F3FF 100%)' }}>
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <p className="text-xs font-semibold tracking-widest text-[#64748B] uppercase mb-3">ELIQUICK LEARNING</p>
          <h2 className="text-[30px] font-bold text-[#142D50] mb-4" style={{ fontFamily: 'Inter, Plus Jakarta Sans, sans-serif' }}>Learning & Examination Hub</h2>
          <p className="text-[15px] text-[#64748B] max-w-3xl mx-auto" style={{ fontFamily: 'Inter, Plus Jakarta Sans, sans-serif' }}>
            Explore curriculum-based learning resources, prepare for examinations and advance your academic journey
          </p>
        </div>

        {/* First Row - Scroll Right to Left */}
        <div className="mb-8 relative">
          {/* Left Arrow Button */}
          <button
            onClick={() => {
              setFirstRowPaused(true)
              if (firstRowRef.current) {
                firstRowRef.current.scrollBy({ left: -300, behavior: 'smooth' })
              }
            }}
            className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white/90 hover:bg-white shadow-lg rounded-full p-2 transition-all hover:scale-110"
            style={{ marginLeft: '-20px' }}
          >
            <ChevronLeft className="h-6 w-6 text-[#2457D6]" />
          </button>

          {/* Right Arrow Button */}
          <button
            onClick={() => {
              setFirstRowPaused(true)
              if (firstRowRef.current) {
                firstRowRef.current.scrollBy({ left: 300, behavior: 'smooth' })
              }
            }}
            className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white/90 hover:bg-white shadow-lg rounded-full p-2 transition-all hover:scale-110"
            style={{ marginRight: '-20px' }}
          >
            <ChevronRight className="h-6 w-6 text-[#2457D6]" />
          </button>

          <div 
            ref={firstRowRef}
            className="overflow-hidden flex gap-6 hover:pause"
            style={{
              animation: firstRowPaused ? 'none' : 'scrollRightToLeft 30s linear infinite'
            }}
            onMouseEnter={(e) => {
              if (!firstRowPaused) {
                e.currentTarget.style.animationPlayState = 'paused'
              }
            }}
            onMouseLeave={(e) => {
              if (!firstRowPaused) {
                e.currentTarget.style.animationPlayState = 'running'
              }
            }}
          >
            {[...firstRowExams, ...firstRowExams].map((exam, index) => (
              <div
                key={`${exam.id}-${index}`}
                className="flex-shrink-0 w-80 bg-white rounded-2xl p-6 transition-all duration-300 cursor-pointer hover:-translate-y-1 hover:shadow-lg hover:border-blue-300"
                style={{
                  border: '1px solid #E2E8F0',
                  boxShadow: '0 4px 16px rgba(15, 23, 42, 0.05)'
                }}
                onClick={() => handleExamSelect(exam)}
              >
                <div className="mb-4">
                  <div className="flex items-center justify-between mb-3">
                    <span className="px-3 py-1 text-xs font-medium rounded-full bg-blue-50 text-blue-600">
                      {exam.abbreviation}
                    </span>
                    <span className="px-3 py-1 text-xs font-medium rounded-full bg-gray-100 text-gray-600">
                      {exam.exam_body}
                    </span>
                  </div>
                  <h3 className="text-[18px] font-semibold text-[#142D50] mb-2" style={{ fontFamily: 'Inter, Plus Jakarta Sans, sans-serif' }}>
                    {exam.exam_name}
                  </h3>
                  <p className="text-[14px] text-[#64748B] leading-relaxed" style={{ fontFamily: 'Inter, Plus Jakarta Sans, sans-serif' }}>
                    {exam.description}
                  </p>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center text-[#168653]">
                      <DollarSign className="h-4 w-4 mr-1" />
                      <span className="text-[18px] font-bold">{exam.currency} {exam.price.toLocaleString()}</span>
                    </div>
                    <div className="flex items-center text-blue-600">
                      <Clock className="h-4 w-4 mr-1" />
                      <span className="text-sm">Flexible</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {exam.exam_types.slice(0, 2).map((type, idx) => (
                      <span key={idx} className="px-2 py-1 text-xs font-medium rounded-md bg-slate-100 text-slate-600">
                        {type}
                      </span>
                    ))}
                    {exam.exam_types.length > 2 && (
                      <span className="px-2 py-1 text-xs font-medium rounded-md bg-slate-100 text-slate-600">
                        +{exam.exam_types.length - 2} more
                      </span>
                    )}
                  </div>

                  <button
                    className="w-full py-3 px-4 text-white font-semibold rounded-lg transition-all duration-200 flex items-center justify-center gap-2"
                    style={{
                      backgroundColor: '#2457D6',
                      borderRadius: '9px'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#1946B8'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#2457D6'}
                    onClick={(e) => {
                      e.stopPropagation()
                      handleExamSelect(exam)
                    }}
                  >
                    Join Now
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Second Row - Scroll Left to Right */}
        <div className="relative">
          {/* Left Arrow Button */}
          <button
            onClick={() => {
              setSecondRowPaused(true)
              if (secondRowRef.current) {
                secondRowRef.current.scrollBy({ left: -300, behavior: 'smooth' })
              }
            }}
            className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white/90 hover:bg-white shadow-lg rounded-full p-2 transition-all hover:scale-110"
            style={{ marginLeft: '-20px' }}
          >
            <ChevronLeft className="h-6 w-6 text-[#2457D6]" />
          </button>

          {/* Right Arrow Button */}
          <button
            onClick={() => {
              setSecondRowPaused(true)
              if (secondRowRef.current) {
                secondRowRef.current.scrollBy({ left: 300, behavior: 'smooth' })
              }
            }}
            className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white/90 hover:bg-white shadow-lg rounded-full p-2 transition-all hover:scale-110"
            style={{ marginRight: '-20px' }}
          >
            <ChevronRight className="h-6 w-6 text-[#2457D6]" />
          </button>

          <div 
            ref={secondRowRef}
            className="overflow-hidden flex gap-6 hover:pause"
            style={{
              animation: secondRowPaused ? 'none' : 'scrollLeftToRight 30s linear infinite'
            }}
            onMouseEnter={(e) => {
              if (!secondRowPaused) {
                e.currentTarget.style.animationPlayState = 'paused'
              }
            }}
            onMouseLeave={(e) => {
              if (!secondRowPaused) {
                e.currentTarget.style.animationPlayState = 'running'
              }
            }}
          >
            {[...secondRowExams, ...secondRowExams].map((exam, index) => (
              <div
                key={`${exam.id}-${index}`}
                className="flex-shrink-0 w-80 bg-white rounded-2xl p-6 transition-all duration-300 cursor-pointer hover:-translate-y-1 hover:shadow-lg hover:border-blue-300"
                style={{
                  border: '1px solid #E2E8F0',
                  boxShadow: '0 4px 16px rgba(15, 23, 42, 0.05)'
                }}
                onClick={() => handleExamSelect(exam)}
              >
                <div className="mb-4">
                  <div className="flex items-center justify-between mb-3">
                    <span className="px-3 py-1 text-xs font-medium rounded-full bg-blue-50 text-blue-600">
                      {exam.abbreviation}
                    </span>
                    <span className="px-3 py-1 text-xs font-medium rounded-full bg-gray-100 text-gray-600">
                      {exam.exam_body}
                    </span>
                  </div>
                  <h3 className="text-[18px] font-semibold text-[#142D50] mb-2" style={{ fontFamily: 'Inter, Plus Jakarta Sans, sans-serif' }}>
                    {exam.exam_name}
                  </h3>
                  <p className="text-[14px] text-[#64748B] leading-relaxed" style={{ fontFamily: 'Inter, Plus Jakarta Sans, sans-serif' }}>
                    {exam.description}
                  </p>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center text-[#168653]">
                      <DollarSign className="h-4 w-4 mr-1" />
                      <span className="text-[18px] font-bold">{exam.currency} {exam.price.toLocaleString()}</span>
                    </div>
                    <div className="flex items-center text-blue-600">
                      <Clock className="h-4 w-4 mr-1" />
                      <span className="text-sm">Flexible</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {exam.exam_types.slice(0, 2).map((type, idx) => (
                      <span key={idx} className="px-2 py-1 text-xs font-medium rounded-md bg-slate-100 text-slate-600">
                        {type}
                      </span>
                    ))}
                    {exam.exam_types.length > 2 && (
                      <span className="px-2 py-1 text-xs font-medium rounded-md bg-slate-100 text-slate-600">
                        +{exam.exam_types.length - 2} more
                      </span>
                    )}
                  </div>

                  <button
                    className="w-full py-3 px-4 text-white font-semibold rounded-lg transition-all duration-200 flex items-center justify-center gap-2"
                    style={{
                      backgroundColor: '#2457D6',
                      borderRadius: '9px'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#1946B8'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#2457D6'}
                    onClick={(e) => {
                      e.stopPropagation()
                      handleExamSelect(exam)
                    }}
                  >
                    Join Now
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <style jsx>{`
          @keyframes scrollRightToLeft {
            0% { transform: translateX(0); }
            100% { transform: translateX(-50%); }
          }
          @keyframes scrollLeftToRight {
            0% { transform: translateX(-50%); }
            100% { transform: translateX(0); }
          }
          .animate-scroll-right-to-left {
            animation: scrollRightToLeft 30s linear infinite;
          }
          .animate-scroll-left-to-right {
            animation: scrollLeftToRight 30s linear infinite;
          }
          .hover\:pause:hover {
            animation-play-state: paused;
          }
        `}</style>

        {/* Application Dialog */}
        <Dialog open={showApplicationForm} onOpenChange={setShowApplicationForm}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-white border-2 border-purple-200">
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Join {selectedExam?.exam_name || 'Professional Exam'}
              </DialogTitle>
              <DialogDescription className="text-gray-600">
                Complete the form below to join and access learning resources
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleApplicationSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="firstName" className="text-purple-700 font-semibold">First Name *</Label>
                  <input
                    id="firstName"
                    className="w-full p-3 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all bg-white"
                    placeholder="Enter your first name"
                    value={applicationData.firstName}
                    onChange={(e) => setApplicationData(prev => ({ ...prev, firstName: e.target.value }))}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="lastName" className="text-purple-700 font-semibold">Last Name *</Label>
                  <input
                    id="lastName"
                    className="w-full p-3 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all bg-white"
                    placeholder="Enter your last name"
                    value={applicationData.lastName}
                    onChange={(e) => setApplicationData(prev => ({ ...prev, lastName: e.target.value }))}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email" className="text-purple-700 font-semibold">Email *</Label>
                  <input
                    id="email"
                    type="email"
                    className="w-full p-3 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all bg-white"
                    placeholder="Enter your email"
                    value={applicationData.email}
                    onChange={(e) => setApplicationData(prev => ({ ...prev, email: e.target.value }))}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone" className="text-purple-700 font-semibold">Phone *</Label>
                  <input
                    id="phone"
                    className="w-full p-3 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all bg-white"
                    placeholder="Enter your phone number"
                    value={applicationData.phone}
                    onChange={(e) => setApplicationData(prev => ({ ...prev, phone: e.target.value }))}
                    required
                  />
                </div>

                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="message" className="text-purple-700 font-semibold">Additional Message (Optional)</Label>
                  <textarea
                    id="message"
                    className="w-full p-3 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all bg-white"
                    rows={3}
                    placeholder="Any additional information or questions"
                    value={applicationData.message}
                    onChange={(e) => setApplicationData(prev => ({ ...prev, message: e.target.value }))}
                  />
                </div>

                {/* Payment Method Selection */}
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="paymentMethodId" className="text-purple-700 font-semibold">Payment Method *</Label>
                  <select
                    id="paymentMethodId"
                    className="w-full p-3 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all bg-white"
                    value={applicationData.paymentMethodId}
                    onChange={(e) => setApplicationData(prev => ({ ...prev, paymentMethodId: e.target.value }))}
                    required
                  >
                    <option value="">Select payment method...</option>
                    {paymentMethods.map((method) => (
                      <option key={method.id} value={method.id}>
                        {method.method_name} {method.price ? `- KES ${method.price.toLocaleString()}` : ''}
                      </option>
                    ))}
                  </select>

                  {/* Show payment method details when selected */}
                  {applicationData.paymentMethodId && (() => {
                    const selectedMethod = paymentMethods.find(m => m.id === applicationData.paymentMethodId)
                    if (!selectedMethod) return null
                    return (
                      <div className="mt-3 p-4 bg-gradient-to-r from-purple-50 to-blue-50 border-2 border-purple-300 rounded-lg">
                        <h4 className="font-semibold mb-2 text-purple-700">{selectedMethod.method_name} Payment Details</h4>
                        <div className="space-y-2 text-sm">
                          <div>
                            <strong className="text-gray-700">Account Details:</strong>
                            <p className="text-gray-700 whitespace-pre-line">{selectedMethod.account_details}</p>
                          </div>
                          <div>
                            <strong className="text-gray-700">Instructions:</strong>
                            <p className="text-gray-700 whitespace-pre-line">{selectedMethod.instructions}</p>
                          </div>
                        </div>
                      </div>
                    )
                  })()}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="paymentReference" className="text-purple-700 font-semibold">Payment Reference *</Label>
                  <input
                    id="paymentReference"
                    className="w-full p-3 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all bg-white"
                    placeholder="Enter M-Pesa transaction ID, bank reference, or till number"
                    value={applicationData.paymentReference}
                    onChange={(e) => setApplicationData(prev => ({ ...prev, paymentReference: e.target.value }))}
                    required
                  />
                </div>
              </div>

              <div className="bg-gradient-to-r from-blue-100 to-purple-100 border-2 border-purple-300 rounded-lg p-4 mb-4">
                <p className="text-sm text-gray-700">
                  <strong className="text-purple-700">Important:</strong> After submission, our super admin will review your registration.
                  You will receive login credentials via email within 24 hours.
                </p>
              </div>

              <div className="flex justify-end space-x-2 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  className="border-purple-500 text-purple-600 hover:bg-purple-50"
                  onClick={() => setShowApplicationForm(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={isSubmitting} className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white">
                  {isSubmitting ? 'Submitting...' : 'Submit Application'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </section>
  )
}
