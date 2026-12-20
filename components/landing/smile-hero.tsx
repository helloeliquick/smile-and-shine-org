'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { ArrowRight } from 'lucide-react'
import { createClient } from '@supabase/supabase-js'

export function SmileHero() {
  const [heroImages, setHeroImages] = useState<string[]>([])
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const [heroContent, setHeroContent] = useState<any>(null)

  useEffect(() => {
    // Fetch hero content from database
    const fetchHeroContent = async () => {
      try {
        const supabase = createClient(
          process.env.NEXT_PUBLIC_SUPABASE_URL!,
          process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
        )
        const { data } = await supabase
          .from('landing_page_settings')
          .select('content')
          .eq('section', 'hero')
          .single()

        if (data?.content) {
          setHeroContent(data.content)
          const images = data.content.background_images || []
          setHeroImages(images)
          console.log('Hero images loaded:', images)
          console.log('Hero content:', data.content)
        }
      } catch (error) {
        console.error('Error fetching hero content:', error)
      }
    }

    fetchHeroContent()
  }, [])

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % Math.max(heroImages.length, 1))
    }, 5000)
    return () => clearInterval(interval)
  }, [heroImages.length])

  const content = heroContent || {
    badge: { text: 'Making a Difference', visible: true },
    headline: 'Empowering Communities. Advancing Dignity. Building a Brighter Future.',
    subheadline: 'Join us in our mission to create positive change in West Pokot County, Kenya',
    primary_cta: { label: 'Donate Now', link: '/donate', visible: true },
    secondary_cta: { label: 'Get Involved', link: '/volunteer', visible: true },
    tagline: 'Empowering Communities. Advancing Dignity. Building a Brighter Future.',
    background_images: []
  }

  const images = heroImages.length > 0 ? heroImages : ['https://images.unsplash.com/photo-1488521787991-ed7b61990424?w=1920', 'https://images.unsplash.com/photo-1532629345422-7515f3d16bb5?w=1920', 'https://images.unsplash.com/photo-1509098263647-6e33440f37e2?w=1920', 'https://images.unsplash.com/photo-1497486751825-1233626480d4?w=1920']

  return (
    <section id="home" className="relative min-h-screen flex items-center justify-center pt-[64px] overflow-hidden">
      {/* Background Image Carousel - Cross-fade transition */}
      <div className="absolute inset-0 z-0">
        {images.length > 0 ? (
          <>
            {/* All images stacked for cross-fade */}
            {images.map((img, index) => (
              <img
                key={img}
                src={`${img}${img.includes('?') ? '&' : '?'}t=${Date.now()}`}
                alt="Smile & Shine Foundation"
                className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ease-in-out ${
                  index === currentImageIndex ? 'opacity-100' : 'opacity-0'
                }`}
                onError={(e) => {
                  console.error('Hero image failed to load:', img)
                }}
                onLoad={() => {
                  console.log('Hero image loaded successfully:', img)
                }}
              />
            ))}
            {/* Carousel Navigation Dots */}
            <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 flex gap-2 z-10">
              {images.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentImageIndex(index)}
                  className={`w-3 h-3 rounded-full transition-all ${
                    index === currentImageIndex ? 'bg-white scale-125' : 'bg-white/50 hover:bg-white/80'
                  }`}
                />
              ))}
            </div>
          </>
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-smile-purple via-smile-green to-smile-yellow flex items-center justify-center">
            <div className="text-center text-white">
              <div className="text-8xl mb-4">🌍</div>
              <p className="text-lg font-medium">Smile & Shine Foundation</p>
              <p className="text-sm mt-2 opacity-80">Empowering Communities in West Pokot County</p>
            </div>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/50 to-black/70" />
      </div>

      {/* Hero Content */}
      <div className="relative z-10 container mx-auto px-4 py-20 md:py-32">
        <div className="max-w-4xl mx-auto text-center">
          {/* Badge */}
          {content.badge?.visible && (
            <div className="inline-flex items-center bg-white/20 backdrop-blur-sm rounded-full px-4 py-2 mb-6">
              <span className="text-white text-sm font-medium">{content.badge.text}</span>
            </div>
          )}

          {/* Headline */}
          <h1 className="text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold text-white mb-6 leading-tight">
            {content.headline}
          </h1>

          {/* Supporting Text */}
          <p className="text-lg md:text-xl lg:text-2xl text-white/90 mb-8 max-w-3xl mx-auto leading-relaxed">
            {content.subheadline}
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-10">
            {content.primary_cta?.visible && (
              <Button
                size="lg"
                className="bg-smile-yellow hover:bg-smile-yellow/90 text-smile-charcoal text-lg px-8 py-6 rounded-full font-semibold shadow-lg hover:shadow-xl transition-all"
                onClick={() => {
                  const section = document.querySelector(content.primary_cta.link)
                  if (section) section.scrollIntoView({ behavior: 'smooth' })
                }}
              >
                {content.primary_cta.label}
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            )}
            {content.secondary_cta?.visible && (
              <Button
                size="lg"
                variant="outline"
                className="bg-white/10 backdrop-blur-sm border-2 border-white text-white text-lg px-8 py-6 rounded-full font-semibold hover:bg-white/20 transition-all"
                onClick={() => {
                  const section = document.querySelector(content.secondary_cta.link)
                  if (section) section.scrollIntoView({ behavior: 'smooth' })
                }}
              >
                {content.secondary_cta.label}
              </Button>
            )}
          </div>

          {/* Tagline */}
          <div className="mt-12 text-white/80 text-base md:text-lg font-light italic">
            {content.tagline}
          </div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-10 animate-bounce">
        <div className="w-6 h-10 border-2 border-white/50 rounded-full flex items-start justify-center p-2">
          <div className="w-1 h-3 bg-white/70 rounded-full" />
        </div>
      </div>
    </section>
  )
}
