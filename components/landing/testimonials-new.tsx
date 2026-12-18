'use client'

import { useState, useEffect } from 'react'
import { Star, Quote } from 'lucide-react'

interface Feedback {
  id: string
  user_name: string
  user_email: string
  user_role: string
  rating: number
  feedback_text: string
  created_at: string
}

export function TestimonialsNew() {
  const [currentTestimonial, setCurrentTestimonial] = useState(0)
  const [testimonials, setTestimonials] = useState<Feedback[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchFeedback = async () => {
      try {
        const response = await fetch('/api/feedback/public')
        if (response.ok) {
          const data = await response.json()
          if (data.feedbacks && data.feedbacks.length > 0) {
            setTestimonials(data.feedbacks)
          }
        }
      } catch (error) {
        console.error('Error fetching feedback:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchFeedback()
  }, [])

  useEffect(() => {
    if (testimonials.length === 0) return

    const interval = setInterval(() => {
      setCurrentTestimonial((prev) => (prev + 1) % testimonials.length)
    }, 5000)
    return () => clearInterval(interval)
  }, [testimonials.length])

  return (
    <section className="py-16 bg-gradient-to-r from-blue-600 to-blue-700">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-white mb-3">
            What Our Community Says
          </h2>
          <p className="text-lg text-white/90">
            Real experiences from students, parents, teachers and administrators using Eliquick.
          </p>
        </div>

        {/* Testimonial Cards Carousel */}
        <div className="relative max-w-6xl mx-auto">
          {loading ? (
            <div className="flex items-center justify-center h-48">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {testimonials.map((testimonial, index) => (
                  <div
                    key={testimonial.id}
                    className={`bg-white rounded-2xl p-6 shadow-lg border border-white/50 transition-all duration-300 ${
                      index === currentTestimonial ? 'scale-105' : 'opacity-80'
                    }`}
                  >
                    <div className="space-y-4">
                      {/* Quote Icon */}
                      <Quote className="w-8 h-8 text-blue-600 mb-2" />

                      {/* Quote */}
                      <p className="text-gray-800 italic leading-relaxed">
                        "{testimonial.feedback_text}"
                      </p>

                      {/* Author Info */}
                      <div className="space-y-2">
                        <div className="font-semibold text-gray-900">
                          {testimonial.user_name}
                        </div>
                        <div className="text-blue-600 text-sm capitalize">
                          {testimonial.user_role}
                        </div>
                      </div>

                      {/* Rating */}
                      <div className="flex space-x-1">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`w-4 h-4 ${
                              i < testimonial.rating
                                ? 'text-blue-600 fill-current'
                                : 'text-gray-300'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Navigation Dots */}
              <div className="flex justify-center space-x-2 mt-8">
                {testimonials.map((_, index) => (
                  <button
                    key={index}
                    className={`w-3 h-3 rounded-full transition-colors ${
                      currentTestimonial === index ? 'bg-white' : 'bg-white/50'
                    }`}
                    onClick={() => setCurrentTestimonial(index)}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  )
}
