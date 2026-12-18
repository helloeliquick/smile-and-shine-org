'use client'

import { useState, useEffect } from 'react'

interface Challenge {
  id: string
  title: string
  description: string
  image_url: string
  image_alt: string
}

export function Challenges() {
  const [currentSlide, setCurrentSlide] = useState(0)

  // Hardcoded 4 challenges
  const challenges: Challenge[] = [
    {
      id: '1',
      title: 'Fragmented Systems',
      description: 'Multiple disconnected platforms create confusion and inefficiency',
      image_url: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&h=600&fit=crop&auto=format',
      image_alt: 'Fragmented systems'
    },
    {
      id: '2',
      title: 'Disconnected Stakeholders',
      description: 'Poor communication between teachers, students, and parents',
      image_url: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=600&h=600&fit=crop&auto=format',
      image_alt: 'Disconnected stakeholders'
    },
    {
      id: '3',
      title: 'Time Consuming Tasks',
      description: 'Manual administrative work takes valuable teaching time',
      image_url: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=600&h=600&fit=crop&auto=format',
      image_alt: 'Time consuming tasks'
    },
    {
      id: '4',
      title: 'Lack of Insights',
      description: 'No data-driven decisions to improve student outcomes',
      image_url: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&h=600&fit=crop&auto=format',
      image_alt: 'Lack of insights'
    }
  ]

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % challenges.length)
    }, 5000)

    return () => clearInterval(interval)
  }, [challenges.length])

  return (
    <section className="py-20 bg-gray-50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            The challenge in modern education
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* LEFT SIDE - Static Title */}
          <div>
            <h3 className="text-2xl font-semibold text-gray-900 mb-6">
              Why schools need a better solution
            </h3>
            <p className="text-lg text-gray-600 leading-relaxed">
              Traditional educational systems create barriers between stakeholders, 
              waste valuable time on administrative tasks, and lack the insights 
              needed to improve student outcomes.
            </p>
          </div>

          {/* RIGHT SIDE - Auto Carousel */}
          <div className="relative h-96 overflow-hidden rounded-xl bg-white shadow-lg">
            <div className="flex transition-transform duration-500 ease-in-out h-full"
                 style={{ transform: `translateX(-${currentSlide * 100}%)` }}>
              {challenges.map((challenge, index) => (
                <div key={index} className="w-full flex-shrink-0 h-full relative">
                  <img
                    src={challenge.image_url}
                    alt={challenge.image_alt || challenge.title}
                    className="w-full h-full object-cover"
                  />
                  {/* Text overlay at bottom */}
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 via-black/60 to-transparent p-6">
                    <div className="text-center space-y-2">
                      <h4 className="text-xl font-semibold text-white">
                        {challenge.title}
                      </h4>
                      <p className="text-gray-200 text-sm">
                        {challenge.description}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Carousel Indicators */}
            <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2 z-10">
              {challenges.map((_, index) => (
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
