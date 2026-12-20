'use client'

import { useState, useEffect, useRef } from 'react'
import { createClient } from '@supabase/supabase-js'
import { School, Users, MapPin, HandHeart } from 'lucide-react'

export function SmileImpact() {
  const [impactData, setImpactData] = useState<any>(null)
  const [isVisible, setIsVisible] = useState(false)
  const sectionRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const fetchImpactData = async () => {
      try {
        const supabase = createClient(
          process.env.NEXT_PUBLIC_SUPABASE_URL!,
          process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
        )
        const { data } = await supabase
          .from('landing_page_settings')
          .select('content')
          .eq('section', 'impact')
          .single()

        if (data?.content) {
          setImpactData(data.content)
          console.log('Impact data loaded:', data.content)
        } else {
          console.log('No impact data found in database')
        }
      } catch (error) {
        console.error('Error fetching impact data:', error)
      }
    }
    fetchImpactData()
  }, [])

  // Intersection Observer to trigger animation when section is visible
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true)
        }
      },
      { threshold: 0.3 }
    )

    if (sectionRef.current) {
      observer.observe(sectionRef.current)
    }

    return () => observer.disconnect()
  }, [])

  // Animated counter hook
  const useCountUp = (end: string, duration: number = 2000) => {
    const [count, setCount] = useState(0)
    const [isAnimating, setIsAnimating] = useState(false)

    useEffect(() => {
      if (!isVisible || isAnimating) return

      // Extract number from string (e.g., "22+" → 22, "6000+" → 6000)
      const numericValue = parseInt(end.replace(/[^0-9]/g, '')) || 0

      if (numericValue === 0) {
        setCount(0)
        return
      }

      setIsAnimating(true)
      let startTime: number
      let animationFrame: number

      const animate = (currentTime: number) => {
        if (!startTime) startTime = currentTime
        const progress = Math.min((currentTime - startTime) / duration, 1)

        // Easing function for smooth animation
        const easeOutQuart = 1 - Math.pow(1 - progress, 4)
        const currentCount = Math.floor(easeOutQuart * numericValue)

        setCount(currentCount)

        if (progress < 1) {
          animationFrame = requestAnimationFrame(animate)
        }
      }

      animationFrame = requestAnimationFrame(animate)

      return () => cancelAnimationFrame(animationFrame)
    }, [isVisible, end, duration, isAnimating])

    // Extract suffix outside useEffect
    const suffix = end.replace(/[0-9]/g, '')
    return `${count}${suffix}`
  }

  const statistics = [
    { key: 'schools_visited', label: 'Schools Visited', icon: School, color: 'bg-blue-500' },
    { key: 'students_reached', label: 'Students Reached', icon: Users, color: 'bg-pink-500' },
    { key: 'volunteers_engaged', label: 'Volunteers Engaged', icon: HandHeart, color: 'bg-green-500' },
    { key: 'counties_reached', label: 'Counties Reached', icon: MapPin, color: 'bg-purple-500' },
  ]

  return (
    <section id="impact" ref={sectionRef} className="py-20 bg-white">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-smile-charcoal mb-4">
            OUR GROWING IMPACT
          </h2>
        </div>

        {/* Statistics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-7xl mx-auto">
          {statistics.map((stat) => {
            const IconComponent = stat.icon
            const defaultValue = stat.key === 'schools_visited' ? '24+' :
                              stat.key === 'students_reached' ? '5,000+' :
                              stat.key === 'volunteers_engaged' ? '500+' :
                              stat.key === 'counties_reached' ? '3' : '0'
            const value = impactData?.[stat.key] || defaultValue
            const animatedValue = useCountUp(value, 2000)
            return (
              <div
                key={stat.key}
                className={`${stat.color} rounded-2xl p-8 text-center group hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1`}
              >
                <div className="inline-flex items-center justify-center w-16 h-16 bg-white/20 rounded-full mb-4">
                  <IconComponent className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-4xl md:text-5xl font-bold text-white mb-2">
                  {animatedValue}
                </h3>
                <p className="text-white/90 font-medium">
                  {stat.label}
                </p>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
