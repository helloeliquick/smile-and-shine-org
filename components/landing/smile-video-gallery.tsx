'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@supabase/supabase-js'
import { Youtube, Play, ChevronDown } from 'lucide-react'
import { Button } from '@/components/ui/button'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

const VIDEOS_PER_PAGE = 6

export function SmileVideoGallery() {
  const [videos, setVideos] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [displayedCount, setDisplayedCount] = useState(VIDEOS_PER_PAGE)

  useEffect(() => {
    const fetchVideos = async () => {
      try {
        const { data } = await supabase
          .from('media_videos')
          .select('*')
          .order('created_at', { ascending: false })

        if (data) setVideos(data)
      } catch (error) {
        console.error('Error fetching videos:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchVideos()
  }, [])

  const displayedVideos = videos.slice(0, displayedCount)
  const hasMore = displayedCount < videos.length

  const loadMore = () => {
    setDisplayedCount(prev => prev + VIDEOS_PER_PAGE)
  }

  const getYouTubeEmbedUrl = (url: string) => {
    const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&]+)/)
    return match ? `https://www.youtube.com/embed/${match[1]}` : url
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-smile-purple mx-auto mb-4"></div>
          <p className="text-smile-charcoal/60">Loading videos...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-smile-lavender/20 to-white">
      {/* Hero Section */}
      <div className="bg-smile-purple text-white py-16 px-4">
        <div className="container mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Video Gallery</h1>
          <p className="text-lg md:text-xl text-white/90 max-w-3xl mx-auto">
            Watch our videos showcasing our programs, events, and the impact we create in communities.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        {videos.length === 0 ? (
          <div className="text-center py-16">
            <Youtube className="w-16 h-16 text-smile-purple/30 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-smile-charcoal mb-2">No Videos Yet</h3>
            <p className="text-smile-charcoal/60">Videos will be displayed here once added by the administrator.</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {displayedVideos.map((video) => (
                <div key={video.id} className="bg-white rounded-xl shadow-lg overflow-hidden">
                  <div className="relative aspect-video bg-gray-100">
                    <iframe
                      src={getYouTubeEmbedUrl(video.youtube_url)}
                      title={video.title}
                      className="w-full h-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                  <div className="p-4">
                    <h3 className="font-bold text-smile-charcoal mb-2">{video.title}</h3>
                    {video.description && (
                      <p className="text-sm text-smile-charcoal/70 line-clamp-2">{video.description}</p>
                    )}
                  </div>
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
                  Load More Videos ({videos.length - displayedCount} remaining)
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
