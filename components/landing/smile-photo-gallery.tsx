'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@supabase/supabase-js'
import { Image as ImageIcon, ChevronDown } from 'lucide-react'
import Image from 'next/image'
import { Button } from '@/components/ui/button'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

const PHOTOS_PER_PAGE = 12

export function SmilePhotoGallery() {
  const [photos, setPhotos] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [currentPage, setCurrentPage] = useState(1)
  const [displayedCount, setDisplayedCount] = useState(PHOTOS_PER_PAGE)

  useEffect(() => {
    const fetchPhotos = async () => {
      try {
        const { data } = await supabase
          .from('media_photos')
          .select('*')
          .order('created_at', { ascending: false })

        if (data) setPhotos(data)
      } catch (error) {
        console.error('Error fetching photos:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchPhotos()
  }, [])

  const displayedPhotos = photos.slice(0, displayedCount)
  const hasMore = displayedCount < photos.length

  const loadMore = () => {
    setDisplayedCount(prev => prev + PHOTOS_PER_PAGE)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-smile-purple mx-auto mb-4"></div>
          <p className="text-smile-charcoal/60">Loading photos...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-smile-lavender/20 to-white">
      {/* Hero Section */}
      <div className="bg-smile-purple text-white py-16 px-4">
        <div className="container mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Photo Gallery</h1>
          <p className="text-lg md:text-xl text-white/90 max-w-3xl mx-auto">
            Explore our journey through captivating images of our activities, events, and impact in the community.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        {photos.length === 0 ? (
          <div className="text-center py-16">
            <ImageIcon className="w-16 h-16 text-smile-purple/30 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-smile-charcoal mb-2">No Photos Yet</h3>
            <p className="text-smile-charcoal/60">Photos will be displayed here once added by the administrator.</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {displayedPhotos.map((photo) => (
                <div key={photo.id} className="group">
                  <div className="relative overflow-hidden rounded-xl shadow-lg">
                    <Image
                      src={photo.image_url}
                      alt={photo.title}
                      width={400}
                      height={256}
                      className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-300"
                      loading="lazy"
                    />
                  </div>
                  <p className="text-sm font-medium text-smile-charcoal mt-2">{photo.title}</p>
                </div>
              ))}
            </div>

            {hasMore && (
              <div className="text-center mt-8">
                <Button
                  onClick={loadMore}
                  className="bg-smile-purple hover:bg-smile-green text-white px-8 py-3 rounded-full"
                >
                  <ChevronDown className="w-4 h-4 mr-2" />
                  Load More Photos ({photos.length - displayedCount} remaining)
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
