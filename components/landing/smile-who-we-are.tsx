'use client'

import { useState, useEffect } from 'react'
import { SmileImageCarousel } from './smile-image-carousel'
import { createClient } from '@supabase/supabase-js'

export function SmileWhoWeAre() {
  const [images, setImages] = useState<string[]>([''])
  const [content, setContent] = useState<any>(null)
  const [refreshKey, setRefreshKey] = useState(0)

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
          .eq('section', 'who_we_are')
          .single()

        if (data?.content) {
          setContent(data.content)
          setImages(data.content.images || [])
          console.log('Who We Are images loaded:', data.content.images)
        }
      } catch (error) {
        console.error('Error fetching who we are content:', error)
      }
    }
    fetchContent()
  }, [refreshKey])

  // Auto-refresh every 5 seconds to pick up new uploads
  useEffect(() => {
    const interval = setInterval(() => {
      setRefreshKey(prev => prev + 1)
    }, 5000)
    return () => clearInterval(interval)
  }, [])

  const displayContent = content || {
    headline: '',
    description: '',
  }

  return (
    <section id="who-we-are" className="py-20 bg-white">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-0 items-stretch w-full">
        {/* Left: Image Carousel */}
        <div className="order-1 h-full">
          <SmileImageCarousel images={images} alt="Community work" />
        </div>

        {/* Right: Text Content */}
        <div className="order-2 flex items-center justify-center px-8 md:px-16 lg:px-24">
          <div className="max-w-2xl">
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-smile-charcoal mb-6">
              {displayContent.headline}
            </h2>

            <div className="space-y-4 text-lg text-smile-charcoal/80 leading-relaxed">
              <p>{displayContent.description}</p>
            </div>

            <div className="mt-8 flex flex-wrap gap-4">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 rounded-full bg-smile-purple" />
                <span className="text-smile-charcoal font-medium">Dignity</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 rounded-full bg-smile-green" />
                <span className="text-smile-charcoal font-medium">Inclusion</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 rounded-full bg-smile-yellow" />
                <span className="text-smile-charcoal font-medium">Opportunity</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
