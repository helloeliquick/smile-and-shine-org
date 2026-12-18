'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Star, MessageSquare } from 'lucide-react'

interface FeedbackItem {
  id: string
  user_name: string
  user_role: string
  rating: number
  testimonial_text: string
  user_image_url?: string
  is_featured: boolean
  created_at: string
}

export function Testimonials() {
  const [testimonials, setTestimonials] = useState<FeedbackItem[]>([])
  const [isLoading, setIsLoading] = useState(true)

  // Fetch approved feedback from API
  const fetchTestimonials = async () => {
    try {
      const response = await fetch('/api/feedback?status=approved&featured=true&limit=8')
      if (!response.ok) throw new Error('Failed to fetch testimonials')
      
      const data = await response.json()
      setTestimonials(data)
    } catch (error) {
      console.error('Error fetching testimonials:', error)
      // Fallback to empty array if API fails
      setTestimonials([])
    } finally {
      setIsLoading(false)
    }
  }

  // Fetch testimonials on mount and set up real-time updates
  useEffect(() => {
    fetchTestimonials()
    
    // Set up interval for real-time updates - refresh every 10 seconds
    const interval = setInterval(fetchTestimonials, 10000)
    
    return () => clearInterval(interval)
  }, [])

  // Add global event listener for feedback updates
  useEffect(() => {
    const handleFeedbackUpdate = () => {
      fetchTestimonials()
    }

    // Listen for custom feedback update events
    window.addEventListener('feedback-updated', handleFeedbackUpdate)
    
    return () => {
      window.removeEventListener('feedback-updated', handleFeedbackUpdate)
    }
  }, [])

  // Display only real approved feedback from database
  const displayTestimonials = testimonials

  return (
    <section id="testimonials" className="px-4 sm:px-6 lg:px-8 py-24 bg-gradient-to-br from-slate-50 via-white to-emerald-50 relative overflow-hidden">
      {/* Background decorative elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-64 h-64 bg-indigo-200/20 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-emerald-200/20 rounded-full blur-3xl"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-r from-indigo-100/10 to-emerald-100/10 rounded-full blur-3xl"></div>
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Premium Header */}
        <div className="text-center mb-20">
          <div className="inline-flex items-center gap-2 mb-6 px-4 py-2 bg-gradient-to-r from-indigo-50 to-emerald-50 rounded-full border border-indigo-100">
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star key={star} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
              ))}
            </div>
            <span className="text-sm font-medium text-slate-600">Trusted by 10,000+ users</span>
          </div>
          <h2 className="text-5xl sm:text-6xl font-bold text-slate-900 mb-6 tracking-tight">
            What Our Community Says
          </h2>
          <p className="text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed font-light">
            Real experiences from students, parents, teachers and administrators using Eliquick.
          </p>
        </div>

        {isLoading ? (
          <div className="flex justify-center items-center py-20">
            <div className="relative">
              <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-600 border-t-transparent"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <Star className="h-6 w-6 text-blue-600 animate-pulse" />
              </div>
            </div>
          </div>
        ) : displayTestimonials.length === 0 ? (
          <div className="text-center py-20">
            <div className="max-w-md mx-auto">
              <div className="mb-8">
                <div className="h-20 w-20 bg-gradient-to-r from-blue-100 to-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <MessageSquare className="h-10 w-10 text-blue-600" />
                </div>
              </div>
              <h3 className="text-2xl font-semibold text-gray-800 mb-4">No Stories Yet</h3>
              <p className="text-gray-600 mb-6 leading-relaxed">
                Be the first to share your Eliquick Academy experience and help others make informed decisions!
              </p>
              <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-4 rounded-full inline-flex items-center gap-2 hover:shadow-lg transition-all duration-300 transform hover:scale-105">
                <Star className="h-5 w-5" />
                <span className="font-semibold">Share Your Story</span>
              </div>
              <p className="text-sm text-gray-500 mt-4">
                Use the feedback form in the footer to submit your experience
              </p>
            </div>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {displayTestimonials.map((testimonial, index) => {
              // Assign gradient colors based on index
              const gradients = [
                'from-blue-500 to-cyan-400',
                'from-emerald-500 to-teal-400',
                'from-violet-500 to-purple-400'
              ]
              const gradient = gradients[index % gradients.length]

              return (
                <Card 
                  key={testimonial.id} 
                  className="group bg-white/80 backdrop-blur-xl rounded-3xl shadow-xl hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 border border-white/50 relative overflow-hidden"
                >
                  {/* Gradient accent at top */}
                  <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${gradient}`}></div>
                  
                  {/* Subtle glow effect */}
                  <div className={`absolute -top-20 -right-20 w-40 h-40 bg-gradient-to-br ${gradient} opacity-10 blur-2xl group-hover:opacity-20 transition-opacity duration-500`}></div>

                  <CardContent className="p-8 relative">
                    {/* Quote Icon */}
                    <div className={`absolute top-6 right-6 w-12 h-12 bg-gradient-to-br ${gradient} rounded-2xl flex items-center justify-center shadow-lg opacity-20`}>
                      <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h3.983v10h-9.983z" />
                      </svg>
                    </div>

                    {/* Avatar Section */}
                    <div className="flex items-start gap-4 mb-6">
                      <div className={`relative flex-shrink-0`}>
                        <div className={`w-16 h-16 rounded-full bg-gradient-to-br ${gradient} p-0.5 shadow-lg`}>
                          <div className="w-full h-full rounded-full bg-white flex items-center justify-center overflow-hidden">
                            {testimonial.user_image_url ? (
                              <img
                                src={testimonial.user_image_url}
                                alt={testimonial.user_name}
                                className="w-full h-full rounded-full object-cover"
                              />
                            ) : (
                              <div className={`w-full h-full rounded-full bg-gradient-to-br ${gradient} flex items-center justify-center text-white font-bold text-2xl`}>
                                {testimonial.user_name.charAt(0).toUpperCase()}
                              </div>
                            )}
                          </div>
                        </div>
                        {/* Verified Badge */}
                        <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center border-2 border-white shadow-lg">
                          <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                          </svg>
                        </div>
                      </div>

                      {/* Name and Role */}
                      <div className="flex-1 min-w-0">
                        <h3 className="font-bold text-lg text-gray-900 mb-1">
                          {testimonial.user_name}
                        </h3>
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-gray-500 capitalize font-medium">
                            {testimonial.user_role}
                          </span>
                          <span className="text-xs px-2 py-0.5 bg-gradient-to-r from-blue-50 to-emerald-50 text-gray-600 rounded-full border border-blue-100">
                            Verified
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Testimonial Content */}
                    <p className="text-gray-700 text-base leading-relaxed mb-6 font-light">
                      "{testimonial.testimonial_text}"
                    </p>

                    {/* Rating Stars */}
                    <div className="flex items-center gap-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star 
                          key={i} 
                          className={`h-5 w-5 ${
                            i < testimonial.rating 
                              ? 'fill-yellow-400 text-yellow-400' 
                              : 'text-gray-200'
                          }`} 
                        />
                      ))}
                      <span className="ml-2 text-sm text-gray-500 font-medium">
                        {testimonial.rating}.0
                      </span>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}
