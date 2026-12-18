'use client'

import { useState, useEffect } from 'react'
import { SmileImageCarousel } from './smile-image-carousel'
import { Heart, Shield, Users, Lightbulb, Handshake, Compass } from 'lucide-react'
import { createClient } from '@supabase/supabase-js'

export function SmileMissionVision() {
  const [images, setImages] = useState<string[]>([])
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
          .eq('section', 'mission_vision')
          .single()

        if (data?.content) {
          setContent(data.content)
          const imageUrls = data.content.images || []
          setImages(imageUrls)
          console.log('Mission Vision images loaded:', imageUrls)
          console.log('Mission Vision content:', data.content)
        }
      } catch (error) {
        console.error('Error fetching mission vision content:', error)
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

  const iconMap: any = {
    Heart,
    Shield,
    Users,
    Lightbulb,
    Handshake,
    Compass
  }

  const displayContent = content || {
    mission: '',
    vision: '',
    values: [],
  }

  // Default Smile & Shine core values if none in database
  const defaultValues = [
    { title: 'Dignity', description: 'We believe every individual deserves respect and dignity regardless of their background.', icon: 'Heart', color: 'bg-smile-purple' },
    { title: 'Inclusion', description: 'We embrace diversity and ensure no one is left behind in our programs.', icon: 'Users', color: 'bg-smile-green' },
    { title: 'Integrity', description: 'We uphold the highest standards of honesty, transparency, and accountability.', icon: 'Shield', color: 'bg-smile-yellow' },
    { title: 'Empowerment', description: 'We empower communities to take charge of their own development.', icon: 'Lightbulb', color: 'bg-blue-500' },
    { title: 'Compassion', description: 'We approach our work with empathy and care for those we serve.', icon: 'Handshake', color: 'bg-pink-500' },
    { title: 'Excellence', description: 'We strive for excellence in all our programs and operations.', icon: 'Compass', color: 'bg-orange-500' },
  ]

  const values = displayContent.values && displayContent.values.length > 0 ? displayContent.values : defaultValues

  return (
    <section id="mission-vision" className="py-20 bg-smile-lavender">
      <div className="px-8 md:px-16 lg:px-24 mb-16">
        <div className="text-center">
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-smile-charcoal mb-4">
            Our Mission, Vision & Values
          </h2>
          <p className="text-lg text-smile-charcoal/70 max-w-2xl mx-auto">
            Guided by purpose, driven by values, committed to impact
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-0 items-stretch w-full mb-20">
        <div className="order-1 flex items-center justify-center px-8 md:px-16 lg:px-24">
          <div className="max-w-2xl w-full">
            <div className="mb-8">
              <h3 className="text-2xl font-bold text-smile-purple mb-4">Our Mission</h3>
              <p className="text-lg text-smile-charcoal/80 leading-relaxed">{displayContent.mission}</p>
            </div>
            <div>
              <h3 className="text-2xl font-bold text-smile-green mb-4">Our Vision</h3>
              <p className="text-lg text-smile-charcoal/80 leading-relaxed">{displayContent.vision}</p>
            </div>
          </div>
        </div>
        <div className="order-2 h-full">
          <SmileImageCarousel images={images} alt="Mission and vision" />
        </div>
      </div>

      <div id="values" className="px-8 md:px-16 lg:px-24">
        <h3 className="text-2xl md:text-3xl font-bold text-smile-charcoal text-center mb-12">
          Our Core Values
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
          {values.map((value: any, index: number) => {
            const IconComponent = iconMap[value.icon] || Heart
            const bgColor = value.color || 'bg-smile-purple'
            return (
              <div key={index} className={`${bgColor} rounded-xl p-6 shadow-md hover:shadow-lg transition-all transform hover:-translate-y-1`}>
                <div className="flex items-center justify-center w-14 h-14 bg-white/20 rounded-full mb-4">
                  <IconComponent className="w-7 h-7 text-white" />
                </div>
                <h4 className="text-xl font-bold text-white mb-2">{value.title}</h4>
                <p className="text-white/90">{value.description}</p>
              </div>
            )
          })}
        </div>
      </div>

      <div className="mt-12 text-center px-8 md:px-16 lg:px-24">
        <p className="text-sm text-smile-charcoal/60 italic">
          * These values reflect our organizational principles. Final values will be confirmed following review of the Foundation's constitution.
        </p>
      </div>
    </section>
  )
}
