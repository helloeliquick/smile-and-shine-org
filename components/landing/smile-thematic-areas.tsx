'use client'

import { useState, useEffect } from 'react'
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react'
import { createClient } from '@supabase/supabase-js'

interface ThematicArea {
  id: string
  title: string
  description: string
  image_url: string
  display_order?: number
  is_active?: boolean
}

export function SmileThematicAreas() {
  const [carouselImages, setCarouselImages] = useState<string[]>([])
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const [thematicAreas, setThematicAreas] = useState<ThematicArea[]>([])
  const [scrollIndex, setScrollIndex] = useState(0)

  useEffect(() => {
    const fetchContent = async () => {
      try {
        const supabase = createClient(
          process.env.NEXT_PUBLIC_SUPABASE_URL!,
          process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
        )
        const { data } = await supabase
          .from('landing_page_settings')
          .select('content')
          .eq('section', 'thematic_areas')
          .single()

        if (data?.content) {
          setCarouselImages(data.content.carousel_images || [])
        }
      } catch (error) {
        console.error('Error fetching thematic content:', error)
      }
    }
    fetchContent()
  }, [])

  useEffect(() => {
    const fetchThematicAreas = async () => {
      try {
        const supabase = createClient(
          process.env.NEXT_PUBLIC_SUPABASE_URL!,
          process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
        )
        const { data, error } = await supabase
          .from('thematic_areas')
          .select('*')
          .eq('is_active', true)
          .order('display_order')

        console.log('Thematic areas data:', data)
        console.log('Thematic areas error:', error)

        if (data && data.length > 0) {
          setThematicAreas(data)
        } else {
          setThematicAreas([])
        }
      } catch (error) {
        console.error('Error fetching thematic areas:', error)
        setThematicAreas([])
      }
    }
    fetchThematicAreas()
  }, [])

  const scrollLeft = () => {
    setScrollIndex((prev) => Math.max(0, prev - 1))
  }

  const scrollRight = () => {
    setScrollIndex((prev) => Math.min(thematicAreas.length - 1, prev + 1))
  }

  useEffect(() => {
    if (carouselImages.length > 1) {
      const interval = setInterval(() => {
        setCurrentImageIndex((prev) => (prev + 1) % carouselImages.length)
      }, 5000)
      return () => clearInterval(interval)
    }
  }, [carouselImages.length])

  return (
    <section id="our-work" className="py-20 bg-white">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-smile-charcoal mb-4">
            Our Thematic Areas
          </h2>
          <p className="text-lg text-smile-charcoal/70 max-w-3xl mx-auto">
            Comprehensive programs addressing the multifaceted needs of our communities
          </p>
        </div>

        {/* Thematic Areas Horizontal Scroll */}
        {thematicAreas.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-smile-charcoal/60 text-lg">No thematic areas added yet. Check back soon!</p>
          </div>
        ) : (
          <div className="relative">
            <button
              onClick={scrollLeft}
              disabled={scrollIndex === 0}
              className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white shadow-lg rounded-full p-3 hover:bg-smile-purple hover:text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>

            <div className="overflow-hidden mx-12">
              <div
                className="flex gap-6 transition-transform duration-500"
                style={{ transform: `translateX(-${scrollIndex * 340}px)` }}
              >
                {thematicAreas.map((area) => (
                  <div
                    key={area.id}
                    className="flex-shrink-0 w-80 group bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 border border-gray-100 hover:border-smile-purple/30"
                  >
                    {/* Image on Top */}
                    <div className="relative h-48 bg-gradient-to-br from-smile-lavender to-smile-mint overflow-hidden">
                      {area.image_url ? (
                        <img
                          src={`${area.image_url}${area.image_url.includes('?') ? '&' : '?'}t=${Date.now()}`}
                          alt={area.name}
                          className="w-full h-full object-cover"
                          key={area.image_url}
                          onError={(e) => {
                            console.error('Thematic area image failed to load:', area.image_url)
                          }}
                          onLoad={() => {
                            console.log('Thematic area image loaded successfully:', area.image_url)
                          }}
                        />
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center bg-smile-lavender">
                          <div className="text-center">
                            <div className="w-16 h-16 mx-auto mb-2 bg-smile-purple/20 rounded-full flex items-center justify-center">
                              <span className="text-3xl">📷</span>
                            </div>
                            <p className="text-sm text-smile-charcoal/60 font-medium">Upload Image</p>
                          </div>
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                    </div>

                    {/* Text Below Image */}
                    <div className="p-6">
                      <h3 className="text-xl font-bold text-smile-charcoal mb-2 group-hover:text-smile-purple transition-colors">
                        {area.title}
                      </h3>
                      <p className="text-smile-charcoal/70 text-sm leading-relaxed mb-4">
                        {area.description}
                      </p>
                      <button className="inline-flex items-center text-smile-purple font-semibold hover:text-smile-green transition-colors group-hover:translate-x-1 transform transition-transform">
                        Learn More
                        <ArrowRight className="ml-2 w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <button
              onClick={scrollRight}
              disabled={scrollIndex >= thematicAreas.length - 1}
              className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white shadow-lg rounded-full p-3 hover:bg-smile-purple hover:text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </div>
        )}

        {/* CTA */}
        <div className="text-center mt-12">
          <button className="bg-smile-purple hover:bg-smile-green text-white px-8 py-4 rounded-full font-semibold shadow-lg hover:shadow-xl transition-all">
            View All Projects
          </button>
        </div>
      </div>
    </section>
  )
}
