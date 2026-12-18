'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@supabase/supabase-js'

interface HeroImage {
  id: string
  name: string
  file_path: string
  alt_text: string
  display_order: number
  public_url: string
}

interface HeroImageCarouselProps {
  className?: string
  autoScroll?: boolean
  scrollInterval?: number
  showIndicators?: boolean
  showControls?: boolean
}

// Create Supabase client outside component to prevent multiple instances
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || '',
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''
)

export default function HeroImageCarousel({
  className = '',
  autoScroll = true,
  scrollInterval = 5000,
  showIndicators = true,
  showControls = false
}: HeroImageCarouselProps) {
  const [images, setImages] = useState<HeroImage[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Fetch hero images from API
  useEffect(() => {
    const fetchImages = async () => {
      try {
        setLoading(true)
        console.log('🔄 Starting hero images fetch...')
        
        // Directly use hardcoded images to ensure they always display
        const hardcodedImages = [
          {
            id: '1',
            name: 'Students Learning in Classroom',
            file_path: 'classroom-learning.jpg',
            alt_text: 'Students engaged in collaborative learning',
            display_order: 1,
            public_url: 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=1200&h=800&fit=crop&auto=format'
          },
          {
            id: '2',
            name: 'Modern Education Technology', 
            file_path: 'education-technology.jpg',
            alt_text: 'Modern digital learning platform in use',
            display_order: 2,
            public_url: 'https://images.unsplash.com/photo-1501504905252-473c47e087f8?w=1200&h=800&fit=crop&auto=format'
          },
          {
            id: '3',
            name: 'Teacher and Students',
            file_path: 'teacher-students.jpg', 
            alt_text: 'Teacher guiding students in interactive learning',
            display_order: 3,
            public_url: 'https://images.unsplash.com/photo-1577896851231-70ef18881754?w=1200&h=800&fit=crop&auto=format'
          },
          {
            id: '4',
            name: 'Digital Classroom',
            file_path: 'digital-classroom.jpg', 
            alt_text: 'Students using tablets and laptops for learning',
            display_order: 4,
            public_url: 'https://images.unsplash.com/photo-1584627253292-9c292a8c8b56?w=1200&h=800&fit=crop&auto=format'
          }
        ]
        
        console.log('🔄 Using hardcoded images:', hardcodedImages.length)
        setImages(hardcodedImages)
        console.log('📊 Images set:', hardcodedImages.length)
      } catch (err) {
        console.error('Error setting hero images:', err)
      } finally {
        setLoading(false)
        console.log('✅ Loading complete')
      }
    }

    fetchImages()
  }, [])

  // Auto-scroll functionality
  useEffect(() => {
    if (!autoScroll || images.length <= 1) return

    const interval = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % images.length)
    }, scrollInterval)

    return () => clearInterval(interval)
  }, [autoScroll, scrollInterval, images.length])

  const goToSlide = (index: number) => {
    setCurrentIndex(index)
  }

  const goToPrevious = () => {
    setCurrentIndex((prevIndex) => 
      prevIndex === 0 ? images.length - 1 : prevIndex - 1
    )
  }

  const goToNext = () => {
    setCurrentIndex((prevIndex) => (prevIndex + 1) % images.length)
  }

  if (loading) {
    return (
      <div className={`w-full h-full flex items-center justify-center bg-gray-100 ${className}`}>
        <div className="animate-pulse">
          <div className="w-16 h-16 bg-gray-300 rounded-full"></div>
        </div>
      </div>
    )
  }

  if (error || images.length === 0) {
    return (
      <div className={`w-full h-full flex items-center justify-center bg-gray-100 ${className}`}>
        <div className="text-center">
          <div className="text-gray-400 text-6xl mb-4">📷</div>
          <p className="text-gray-500">
            {error || 'No images available'}
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className={`relative w-full h-full overflow-hidden ${className}`}>
      {/* Main image container */}
      <div className="relative w-full h-full">
        {images.map((image, index) => (
          <div
            key={image.id}
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
              index === currentIndex ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <img
              src={image.public_url}
              alt={image.alt_text || image.name}
              className="w-full h-full object-cover"
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: 'center'
              }}
            />
          </div>
        ))}
      </div>

      {/* Navigation controls */}
      {showControls && images.length > 1 && (
        <>
          <button
            onClick={goToPrevious}
            className="absolute left-4 top-1/2 -translate-y-1/2 bg-black/50 text-white p-2 rounded-full hover:bg-black/70 transition-colors z-10"
            aria-label="Previous image"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
          </button>
          <button
            onClick={goToNext}
            className="absolute right-4 top-1/2 -translate-y-1/2 bg-black/50 text-white p-2 rounded-full hover:bg-black/70 transition-colors z-10"
            aria-label="Next image"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5l7 7-7 7"
              />
            </svg>
          </button>
        </>
      )}

      {/* Indicators */}
      {showIndicators && images.length > 1 && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex space-x-2 z-10">
          {images.map((_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              className={`w-2 h-2 rounded-full transition-colors ${
                index === currentIndex
                  ? 'bg-white'
                  : 'bg-white/50 hover:bg-white/70'
              }`}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  )
}
