'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Star, MessageSquare, Send, X } from 'lucide-react'
import { toast } from 'sonner'

interface FeedbackFormData {
  user_name: string
  user_email: string
  user_role: string
  custom_role: string
  rating: number
  feedback_text: string
}

export function FeedbackForm() {
  const [isOpen, setIsOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formData, setFormData] = useState<FeedbackFormData>({
    user_name: '',
    user_email: '',
    user_role: 'student',
    custom_role: '',
    rating: 0,
    feedback_text: ''
  })

  const handleRatingClick = (rating: number) => {
    setFormData(prev => ({ ...prev, rating }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (formData.rating === 0) {
      toast.error('Please select a rating')
      return
    }
    
    if (!formData.user_name.trim() || !formData.feedback_text.trim()) {
      toast.error('Please fill in all required fields')
      return
    }

    setIsSubmitting(true)
    
    try {
      const response = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })

      if (response.ok) {
        toast.success('Thank you for your feedback! It will be reviewed by our team.')
        setFormData({
          user_name: '',
          user_email: '',
          user_role: 'student',
          custom_role: '',
          rating: 0,
          feedback_text: ''
        })
        setIsOpen(false)
        
        // Trigger real-time update for admin dashboard
        window.dispatchEvent(new CustomEvent('feedback-submitted'))
      } else {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to submit feedback')
      }
    } catch (error) {
      console.error('Error submitting feedback:', error)
      toast.error(error instanceof Error ? error.message : 'Failed to submit feedback')
    } finally {
      setIsSubmitting(false)
    }
  }

  const StarRating = ({ rating, onRatingClick, interactive = true }: { 
    rating: number; 
    onRatingClick: (rating: number) => void; 
    interactive?: boolean;
  }) => {
    return (
      <div className="flex space-x-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`h-6 w-6 transition-colors ${
              star <= rating 
                ? 'fill-yellow-400 text-yellow-400' 
                : 'text-gray-300'
            } ${interactive ? 'cursor-pointer hover:text-yellow-400' : ''}`}
            onClick={() => interactive && onRatingClick(star)}
          />
        ))}
      </div>
    )
  }

  if (!isOpen) {
    return (
      <div className="text-center">
        <Button
          onClick={() => setIsOpen(true)}
          className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-6 py-3 rounded-full font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg"
        >
          <MessageSquare className="h-5 w-5 mr-2" />
          Share Your Feedback
        </Button>
        <p className="text-gray-600 mt-2 text-sm">
          Help us improve by sharing your experience
        </p>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <CardHeader className="relative">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-emerald-600 bg-clip-text text-transparent">
                We appreciate your feedback
              </CardTitle>
              <CardDescription className="text-gray-600 mt-2">
                We are always looking for ways to improve your experience. Please take a moment to evaluate and tell us what you think.
              </CardDescription>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsOpen(false)}
              className="absolute top-4 right-4"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Name */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Your Name <span className="text-red-500">*</span>
              </label>
              <Input
                value={formData.user_name}
                onChange={(e) => setFormData(prev => ({ ...prev, user_name: e.target.value }))}
                placeholder="Enter your name"
                required
              />
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Your Email
              </label>
              <Input
                type="email"
                value={formData.user_email}
                onChange={(e) => setFormData(prev => ({ ...prev, user_email: e.target.value }))}
                placeholder="Enter your email"
              />
            </div>

            {/* Role */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Your Role
              </label>
              <div className="flex flex-wrap gap-2 mb-3">
                {['student', 'parent', 'teacher', 'administrator', 'ceo', 'eliquick-staff', 'leader', 'politician'].map((role) => (
                  <Badge
                    key={role}
                    variant={formData.user_role === role ? 'default' : 'outline'}
                    className="cursor-pointer px-3 py-1"
                    onClick={() => setFormData(prev => ({ ...prev, user_role: role, custom_role: '' }))}
                  >
                    {role.charAt(0).toUpperCase() + role.slice(1).replace('-', ' ')}
                  </Badge>
                ))}
                <Badge
                  variant={formData.user_role === 'other' ? 'default' : 'outline'}
                  className="cursor-pointer px-3 py-1"
                  onClick={() => setFormData(prev => ({ ...prev, user_role: 'other' }))}
                >
                  Other
                </Badge>
              </div>
              {formData.user_role === 'other' && (
                <Input
                  value={formData.custom_role}
                  onChange={(e) => setFormData(prev => ({ ...prev, custom_role: e.target.value }))}
                  placeholder="Specify your role (e.g., CEO EliQuick, Minister, etc.)"
                  className="w-full"
                />
              )}
            </div>

            {/* Rating */}
            <div>
              <label className="block text-sm font-medium mb-3">
                Rate your experience <span className="text-red-500">*</span>
              </label>
              <div className="flex items-center space-x-4">
                <StarRating 
                  rating={formData.rating} 
                  onRatingClick={handleRatingClick}
                />
                <span className="text-sm text-gray-600">
                  {formData.rating === 0 ? 'Please select a rating' : 
                   formData.rating === 1 ? 'Poor' :
                   formData.rating === 2 ? 'Fair' :
                   formData.rating === 3 ? 'Good' :
                   formData.rating === 4 ? 'Very Good' : 'Excellent'}
                </span>
              </div>
            </div>

            {/* Feedback Text */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Your Feedback <span className="text-red-500">*</span>
              </label>
              <Textarea
                value={formData.feedback_text}
                onChange={(e) => setFormData(prev => ({ ...prev, feedback_text: e.target.value }))}
                placeholder="What can we do to improve your experience?"
                rows={5}
                required
              />
            </div>

            {/* Submit Buttons */}
            <div className="flex justify-end space-x-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsOpen(false)}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="bg-gradient-to-r from-blue-600 to-emerald-600 hover:from-blue-700 hover:to-emerald-700"
              >
                {isSubmitting ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Submitting...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4 mr-2" />
                    Submit My Feedback
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
