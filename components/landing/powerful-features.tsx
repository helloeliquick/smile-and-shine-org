'use client'

import { useState, useEffect } from 'react'

interface PowerfulFeature {
  id: string
  title: string
  description: string
  image_url: string
  image_alt: string
}

export function PowerfulFeatures() {
  const [currentSlide, setCurrentSlide] = useState(0)

  // Hardcoded static features with images
  const features: PowerfulFeature[] = [
    {
      id: '1',
      title: 'Class Management',
      description: 'Organize and manage classes efficiently with intuitive tools',
      image_url: '/images/class-management.jpg.jpg',
      image_alt: 'Classroom management'
    },
    {
      id: '2',
      title: 'Student Tracking',
      description: 'Monitor student progress and performance in real-time',
      image_url: '/images/student-tracking.jpg.PNG',
      image_alt: 'Student tracking dashboard'
    },
    {
      id: '3',
      title: 'Attendance System',
      description: 'Automated attendance tracking with instant notifications',
      image_url: '/images/attendance-system.jpg.PNG',
      image_alt: 'Attendance system'
    },
    {
      id: '4',
      title: 'Grade Management',
      description: 'Comprehensive grading and reporting system',
      image_url: '/images/grade-management.jpg.PNG',
      image_alt: 'Grade management'
    },
    {
      id: '5',
      title: 'Communication Hub',
      description: 'Seamless communication between teachers, students, and parents',
      image_url: '/images/communication-hub.jpg.PNG',
      image_alt: 'Communication hub'
    },
    {
      id: '6',
      title: 'Resource Library',
      description: 'Centralized repository for educational materials and resources',
      image_url: '/images/resource-library.jpg.PNG',
      image_alt: 'Resource library'
    }
  ]

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % features.length)
    }, 5000)

    return () => clearInterval(interval)
  }, [features.length])

  return (
    <section id="features" className="py-20 bg-slate-50">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* LEFT SIDE - Content */}
          <div className="space-y-8">
            <h2 className="text-4xl font-bold text-slate-900 mb-6">
              Powerful features for every role
            </h2>
            <p className="text-xl text-slate-600 leading-relaxed">
              Everything you need to run your school efficiently, from classroom management to comprehensive analytics, all in one unified platform
            </p>
          </div>

          {/* RIGHT SIDE - Auto Carousel */}
          <div className="relative h-96 overflow-hidden rounded-xl bg-white shadow-lg">
            <div className="flex transition-transform duration-500 ease-in-out h-full"
                 style={{ transform: `translateX(-${currentSlide * 100}%)` }}>
              {features.map((feature, index) => (
                <div key={index} className="w-full flex-shrink-0 h-full relative">
                  <img
                    src={feature.image_url}
                    alt={feature.image_alt || feature.title}
                    className="w-full h-full object-cover"
                  />
                  {/* Text overlay at bottom */}
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 via-black/60 to-transparent p-6">
                    <div className="text-center space-y-2">
                      <h4 className="text-xl font-semibold text-white">
                        {feature.title}
                      </h4>
                      <p className="text-gray-200 text-sm">
                        {feature.description}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Carousel Indicators */}
            <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2 z-10">
              {features.map((_, index) => (
                <button
                  key={index}
                  className={`w-2 h-2 rounded-full transition-colors ${
                    currentSlide === index ? 'bg-white' : 'bg-white/50'
                  }`}
                  onClick={() => setCurrentSlide(index)}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
