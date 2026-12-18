'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { CheckCircle, Mail, Send, Star } from 'lucide-react'
import { toast } from 'sonner'

export function FinalCTA() {
  const [email, setEmail] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [feedback, setFeedback] = useState('')
  const [rating, setRating] = useState(0)
  const [isSubmittingFeedback, setIsSubmittingFeedback] = useState(false)
  const [feedbackName, setFeedbackName] = useState('')
  const [feedbackEmail, setFeedbackEmail] = useState('')

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!email) {
      toast.error('Please enter your email address')
      return
    }

    setIsSubmitting(true)
    try {
      const response = await fetch('/api/newsletter/subscribe', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      })

      if (response.ok) {
        toast.success('Successfully subscribed to our newsletter!')
        setEmail('')
      } else if (response.status === 409) {
        toast.error('This email is already subscribed to our newsletter')
      } else {
        const errorData = await response.json()
        toast.error(errorData.error || 'Failed to subscribe. Please try again.')
      }
    } catch (error) {
      toast.error('Failed to subscribe. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleFeedbackSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!feedbackName || !feedbackEmail || !feedback || rating === 0) {
      toast.error('Please fill in all fields and provide a rating')
      return
    }

    setIsSubmittingFeedback(true)
    try {
      toast.success('Thank you for your feedback!')
      setFeedback('')
      setRating(0)
      setFeedbackName('')
      setFeedbackEmail('')
    } catch (error) {
      toast.error('Failed to submit feedback. Please try again.')
    } finally {
      setIsSubmittingFeedback(false)
    }
  }

  return (
    <>
      {/* Newsletter Section Only */}
      <section className="py-8 bg-[#023047]">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <div className="mb-3">
              <div className="inline-flex items-center justify-center w-12 h-12 bg-[#219EBC] rounded-full mb-2">
                <Mail className="w-6 h-6 text-white" />
              </div>
            </div>
            
            <h2 className="text-2xl font-bold text-white mb-2">
              Subscribe to Our Newsletter
            </h2>
            <p className="text-sm text-[#8ECAE6] mb-4 max-w-2xl mx-auto">
              Stay updated with the latest exam announcements, educational resources, and exclusive offers from Eliquick Academy.
            </p>
            
            {/* Newsletter Signup Form */}
            <form onSubmit={handleSubscribe} className="max-w-md mx-auto">
              <div className="flex flex-col sm:flex-row gap-2">
                <Input
                  type="email"
                  placeholder="Enter your email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="flex-1 px-3 py-2 rounded-lg border-[#8ECAE6] bg-white text-[#023047] placeholder-[#8ECAE6]"
                  required
                />
                <Button 
                  type="submit" 
                  size="lg"
                  disabled={isSubmitting}
                  className="bg-[#FB8500] hover:bg-[#FFB703] text-white px-5 py-2 rounded-lg font-semibold"
                >
                  {isSubmitting ? (
                    'Subscribing...'
                  ) : (
                    <>
                      Subscribe
                      <Send className="w-4 h-4 ml-2" />
                    </>
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
      </section>
    </>
  )
}
