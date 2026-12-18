'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@supabase/supabase-js'
import { School, Users, MapPin, HandHeart } from 'lucide-react'

export function SmileImpact() {
  const [impactData, setImpactData] = useState<any>(null)
  const [refreshKey, setRefreshKey] = useState(0)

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
  }, [refreshKey])

  // Auto-refresh every 5 seconds to pick up new uploads
  useEffect(() => {
    const interval = setInterval(() => {
      setRefreshKey(prev => prev + 1)
    }, 5000)
    return () => clearInterval(interval)
  }, [])

  const statistics = [
    { key: 'schools_visited', label: 'Schools Visited', icon: School, color: 'bg-blue-500' },
    { key: 'students_reached', label: 'Students Reached', icon: Users, color: 'bg-pink-500' },
    { key: 'volunteers_engaged', label: 'Volunteers Engaged', icon: HandHeart, color: 'bg-green-500' },
    { key: 'counties_reached', label: 'Counties Reached', icon: MapPin, color: 'bg-purple-500' },
  ]

  return (
    <section id="impact" className="py-20 bg-white">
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
            const value = impactData?.[stat.key] || '0'
            return (
              <div
                key={stat.key}
                className={`${stat.color} rounded-2xl p-8 text-center group hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1`}
              >
                <div className="inline-flex items-center justify-center w-16 h-16 bg-white/20 rounded-full mb-4">
                  <IconComponent className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-4xl md:text-5xl font-bold text-white mb-2">
                  {value}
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
