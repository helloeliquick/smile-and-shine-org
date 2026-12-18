'use client'

import { useState, useEffect } from 'react'

interface TierFeature {
  id: string
  tier: string
  title: string
  description: string
  image_url: string
  image_alt: string
}

export function WhyEliquick() {
  const [currentSlide, setCurrentSlide] = useState(0)
  const [features, setFeatures] = useState<TierFeature[]>([])
  const [loading, setLoading] = useState(true)

  // Default fallback images
  const defaultFeatures: TierFeature[] = [
    {
      id: '1',
      tier: 'teachers',
      title: 'For Teachers',
      description: 'Streamlined teaching experience',
      image_url: 'https://images.unsplash.com/photo-1577896851231-70ef18881754?w=800&h=600&fit=crop&auto=format',
      image_alt: 'Teacher guiding students'
    },
    {
      id: '2',
      tier: 'students',
      title: 'For Students',
      description: 'Enhanced learning experience',
      image_url: 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=800&h=600&fit=crop&auto=format',
      image_alt: 'Students engaged in learning'
    },
    {
      id: '3',
      tier: 'parents',
      title: 'For Parents',
      description: 'Stay connected with your child progress',
      image_url: 'https://images.unsplash.com/photo-1501504905252-473c47e087f8?w=800&h=600&fit=crop&auto=format',
      image_alt: 'Parent and child learning together'
    },
    {
      id: '4',
      tier: 'admins',
      title: 'For Admins',
      description: 'Comprehensive school management',
      image_url: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800&h=600&fit=crop&auto=format',
      image_alt: 'School administration dashboard'
    }
  ]

  useEffect(() => {
    const fetchImages = async () => {
      try {
        const response = await fetch('/api/landing-page-images?section=why-eliquick')
        const data = await response.json()

        console.log('Fetched landing page images:', data)

        if (data && data.length > 0) {
          // Map database images to tier features
          const tierMap: Record<string, TierFeature> = {
            teachers: { ...defaultFeatures[0] },
            students: { ...defaultFeatures[1] },
            parents: { ...defaultFeatures[2] },
            admins: { ...defaultFeatures[3] }
          }

          // Update with database images
          data.forEach((item: any) => {
            console.log('Processing item:', item)
            if (item.tier && tierMap[item.tier]) {
              console.log(`Updating tier ${item.tier} with image:`, item.image_url)
              tierMap[item.tier] = {
                id: item.id,
                tier: item.tier,
                title: item.title || tierMap[item.tier].title,
                description: item.description || tierMap[item.tier].description,
                image_url: item.image_url || tierMap[item.tier].image_url,
                image_alt: item.image_alt || tierMap[item.tier].image_alt
              }
            } else {
              console.log('Item missing tier or tier not in map:', item)
            }
          })

          console.log('Final tierMap:', tierMap)
          setFeatures(Object.values(tierMap))
        } else {
          console.log('No data returned, using default images')
          setFeatures(defaultFeatures)
        }
      } catch (error) {
        console.error('Error fetching landing page images:', error)
        setFeatures(defaultFeatures)
      } finally {
        setLoading(false)
      }
    }

    fetchImages()
  }, [])

  useEffect(() => {
    if (features.length === 0) return

    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % features.length)
    }, 5000)

    return () => clearInterval(interval)
  }, [features.length])

  return (
    <section>
      <div className="container mx-auto py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-0">
          {/* LEFT SIDE - Image Carousel - Full Width Left Half, No Background */}
          <div className="relative h-[400px] lg:h-[500px] overflow-hidden">
            {loading ? (
              <div className="flex items-center justify-center h-full bg-gray-200">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#219EBC]"></div>
              </div>
            ) : (
              <>
                <div className="flex transition-transform duration-500 ease-in-out h-full"
                     style={{ transform: `translateX(-${currentSlide * 100}%)` }}>
                  {features.map((feature, index) => (
                    <div key={index} className="w-full flex-shrink-0">
                      <img
                        src={feature.image_url}
                        alt={feature.image_alt || feature.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ))}
                </div>

                {/* Carousel Indicators */}
                <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2 z-10">
                  {features.map((_, index) => (
                    <button
                      key={index}
                      className={`w-3 h-3 rounded-full transition-colors ${
                        currentSlide === index ? 'bg-white' : 'bg-white/50'
                      }`}
                      onClick={() => setCurrentSlide(index)}
                    />
                  ))}
                </div>
              </>
            )}
          </div>

          {/* RIGHT SIDE - Content - Blue Background */}
          <div className="bg-[#164BA1] flex flex-col justify-center p-8 lg:p-12 space-y-6">
            <h2 className="text-3xl font-bold text-white mb-4">
              Why choose Eliquick?
            </h2>
            <p className="text-lg text-white/90 leading-relaxed mb-6">
              Built for everyone in your educational ecosystem
            </p>
            <p className="text-lg text-white/90 leading-relaxed mb-6">
              One platform connecting your entire school community with powerful tools built for education.
            </p>

            {/* Features List */}
            <div className="space-y-3">
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-white rounded-full"></div>
                <span className="font-semibold text-white">Real-time collaboration platform</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-white rounded-full"></div>
                <span className="font-semibold text-white">Unified communication channels</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-white rounded-full"></div>
                <span className="font-semibold text-white">Automated workflows</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-white rounded-full"></div>
                <span className="font-semibold text-white">Comprehensive analytics</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-white rounded-full"></div>
                <span className="font-semibold text-white">Mobile-friendly interface</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-white rounded-full"></div>
                <span className="font-semibold text-white">Secure data storage</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
