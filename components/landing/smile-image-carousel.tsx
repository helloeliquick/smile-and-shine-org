'use client'

import { useState, useEffect } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

interface SmileImageCarouselProps {
  images: string[]
  alt?: string
  autoplay?: boolean
  interval?: number
}

export function SmileImageCarousel({
  images,
  alt = 'Image',
  autoplay = true,
  interval = 5000,
}: SmileImageCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0)

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev + 1) % images.length)
  }

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev - 1 + images.length) % images.length)
  }

  const goToSlide = (index: number) => {
    setCurrentIndex(index)
  }

  useEffect(() => {
    if (!autoplay || images.length === 0) return
    const timer = setInterval(nextSlide, interval)
    return () => clearInterval(timer)
  }, [autoplay, interval, images.length])

  if (images.length === 0) {
    return (
      <div className="relative w-full h-full min-h-[500px] md:min-h-[600px] lg:min-h-[700px] bg-gradient-to-br from-smile-lavender to-smile-mint overflow-hidden flex items-center justify-center">
        <div className="text-center p-8">
          <div className="text-6xl mb-4">🖼️</div>
          <p className="text-smile-charcoal/60 text-sm font-medium">
            {images.length === 0 ? 'Add images via Super Admin Dashboard' : `Image ${currentIndex + 1} of ${images.length}`}
          </p>
          <p className="text-smile-charcoal/40 text-xs mt-2">
            Go to Landing Page Settings to add image URLs
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="relative w-full h-full min-h-[500px] md:min-h-[600px] lg:min-h-[700px] bg-gray-100 overflow-hidden group">
      {/* Main Image */}
      <div className="relative w-full h-full">
        <img
          src={`${images[currentIndex]}${images[currentIndex].includes('?') ? '&' : '?'}t=${Date.now()}`}
          alt={`${alt} ${currentIndex + 1}`}
          className="w-full h-full object-cover transition-opacity duration-500"
          key={images[currentIndex]}
          onError={(e) => {
            console.error('Carousel image failed to load:', images[currentIndex])
          }}
          onLoad={() => {
            console.log('Carousel image loaded successfully:', images[currentIndex])
          }}
        />
      </div>

      {/* Navigation Arrows */}
      {images.length > 1 && (
        <>
          <button
            onClick={prevSlide}
            className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white text-smile-charcoal p-2 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"
            aria-label="Previous image"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={nextSlide}
            className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white text-smile-charcoal p-2 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"
            aria-label="Next image"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </>
      )}

      {/* Dots Navigation */}
      {images.length > 1 && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex space-x-2">
          {images.map((_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              className={`w-3 h-3 rounded-full transition-all ${
                index === currentIndex ? 'bg-smile-yellow w-6' : 'bg-white/70 hover:bg-white'
              }`}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  )
}
