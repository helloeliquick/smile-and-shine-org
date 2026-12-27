'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@supabase/supabase-js'
import { Youtube, Heart, Calendar, ChevronDown } from 'lucide-react'
import { Button } from '@/components/ui/button'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

const STORIES_PER_PAGE = 6

export function SmileStories() {
  const [stories, setStories] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [displayedCount, setDisplayedCount] = useState(STORIES_PER_PAGE)

  useEffect(() => {
    const fetchStories = async () => {
      try {
        const { data } = await supabase
          .from('media_stories')
          .select('*')
          .order('date', { ascending: false })

        if (data) setStories(data)
      } catch (error) {
        console.error('Error fetching stories:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchStories()
  }, [])

  const displayedStories = stories.slice(0, displayedCount)
  const hasMore = displayedCount < stories.length

  const loadMore = () => {
    setDisplayedCount(prev => prev + STORIES_PER_PAGE)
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
          <p className="text-smile-charcoal/60">Loading stories...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-smile-lavender/20 to-white">
      {/* Hero Section */}
      <div className="bg-smile-purple text-white py-16 px-4">
        <div className="container mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Stories from the Community</h1>
          <p className="text-lg md:text-xl text-white/90 max-w-3xl mx-auto">
            Hear inspiring stories from the communities we serve. Real people, real impact, real change.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        {stories.length === 0 ? (
          <div className="text-center py-16">
            <Heart className="w-16 h-16 text-smile-purple/30 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-smile-charcoal mb-2">No Stories Yet</h3>
            <p className="text-smile-charcoal/60">Community stories will be displayed here once added by the administrator.</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {displayedStories.map((story) => (
                <div key={story.id} className="bg-white rounded-xl shadow-lg overflow-hidden">
                  <div className="relative aspect-video bg-gray-100">
                    <iframe
                      src={getYouTubeEmbedUrl(story.youtube_url)}
                      title={story.title}
                      className="w-full h-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                  <div className="p-6">
                    <div className="flex items-center gap-2 text-sm text-smile-purple mb-2">
                      <Calendar className="w-4 h-4" />
                      {story.date}
                    </div>
                    <h3 className="font-bold text-xl text-smile-charcoal mb-3">{story.title}</h3>
                    {story.description && (
                      <p className="text-smile-charcoal/70">{story.description}</p>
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
                  Load More Stories ({stories.length - displayedCount} remaining)
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
