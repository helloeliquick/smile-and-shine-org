'use client'

import { useState, useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { ChevronLeft, ChevronRight, Calendar, ExternalLink } from 'lucide-react'

interface NewsItem {
  id: string
  title: string
  content: string
  image_url: string
  date: string
  author: string
  full_content_url: string
}

export function NewsEvents() {
  const [newsItems, setNewsItems] = useState<NewsItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [expandedItem, setExpandedItem] = useState<string | null>(null)
  const scrollContainerRef = useRef<HTMLDivElement>(null)

  // Fetch news items from API - moved outside useEffect for event listener access
  const fetchNewsItems = async () => {
    try {
      const response = await fetch('/api/news')
      if (!response.ok) throw new Error('Failed to fetch news items')
      
      const data = await response.json()
      setNewsItems(data)
    } catch (error) {
      console.error('Error fetching news items:', error)
      // Fallback to empty array
      setNewsItems([])
    } finally {
      setIsLoading(false)
    }
  }

  // Fetch news items on mount and set up real-time updates
  useEffect(() => {
    fetchNewsItems()
    
    // Set up interval for real-time updates - refresh every 3 seconds
    const interval = setInterval(fetchNewsItems, 3000)
    
    return () => clearInterval(interval)
  }, [])

  // Add global event listener for news updates
  useEffect(() => {
    const handleNewsUpdate = () => {
      fetchNewsItems()
    }

    // Listen for custom news update events
    window.addEventListener('news-updated', handleNewsUpdate)
    
    return () => {
      window.removeEventListener('news-updated', handleNewsUpdate)
    }
  }, [])

  // Auto-scroll functionality
  useEffect(() => {
    const container = scrollContainerRef.current
    if (!container) return

    let scrollPosition = 0
    const scrollStep = 1 // pixels per scroll

    const scrollInterval = setInterval(() => {
      if (container.scrollLeft >= container.scrollWidth - container.clientWidth) {
        // Reset to beginning when reaching the end
        container.scrollLeft = 0
        scrollPosition = 0
      } else {
        // Scroll right
        container.scrollLeft += scrollStep
        scrollPosition += scrollStep
      }
    }, 5000) // Scroll every 5 seconds

    return () => clearInterval(scrollInterval)
  }, [newsItems.length])

  if (isLoading) {
    return (
      <section id="blog" className="px-4 sm:px-6 lg:px-8 py-20 bg-gradient-to-br from-blue-50 to-indigo-50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4 text-gray-900">News & Events</h2>
            <p className="text-lg text-gray-600">Stay updated with the latest happenings at Eliquick Academy</p>
          </div>
          <div className="flex justify-center items-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section id="blog" className="px-4 sm:px-6 lg:px-8 py-20 bg-gradient-to-br from-blue-50 to-indigo-50">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4 text-gray-900">News & Events</h2>
          <p className="text-lg text-gray-600">Stay updated with the latest happenings at Eliquick Academy</p>
        </div>

        {/* Horizontal Scrolling News Container */}
        <div className="relative">
          {/* Navigation Buttons */}
          <div className="absolute top-1/2 left-0 right-0 z-10 flex justify-between items-center px-4 pointer-events-none">
            <div className="bg-white/90 backdrop-blur-sm rounded-full p-2 shadow-lg pointer-events-auto">
              <ChevronLeft className="h-6 w-6 text-gray-700" />
            </div>
            <div className="bg-white/90 backdrop-blur-sm rounded-full p-2 shadow-lg pointer-events-auto">
              <ChevronRight className="h-6 w-6 text-gray-700" />
            </div>
          </div>

          {/* News Cards Container */}
          <div 
            ref={scrollContainerRef}
            className="overflow-x-auto scrollbar-hide pb-4"
            style={{
              scrollbarWidth: 'none',
              msOverflowStyle: 'none',
              WebkitScrollbar: 'none'
            }}
          >
            <div className="flex space-x-6" style={{ width: 'max-content' }}>
              {newsItems.map((item) => (
                <div
                  key={item.id}
                  className="flex-shrink-0 w-80 bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-300 transform hover:scale-105 hover:rotate-1 border border-gray-100"
                >
                  {/* News Image */}
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={item.image_url}
                      alt={item.title}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement
                        target.src = 'https://images.unsplash.com/photo-1486312338419-a2e751ed1fc1?w=400&h=250&fit=crop'
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
                  </div>

                  {/* News Content */}
                  <div className="p-6">
                    {/* Date */}
                    <div className="flex items-center text-sm font-medium text-blue-600 mb-3 bg-blue-50 px-3 py-1 rounded-full inline-block">
                      <Calendar className="h-4 w-4 mr-2 text-blue-500" />
                      {new Date(item.date).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </div>

                    {/* Title */}
                    <h3 className="text-lg font-bold bg-gradient-to-r from-gray-800 to-gray-900 bg-clip-text text-transparent mb-3 line-clamp-2 hover:from-blue-600 hover:to-purple-600 transition-all duration-300">
                      {item.title}
                    </h3>

                    {/* News Content Snippet */}
                    <p className={`text-gray-700 text-sm mb-4 leading-relaxed bg-gradient-to-r from-gray-50 to-white p-3 rounded-lg border border-gray-100 ${expandedItem === item.id ? '' : 'line-clamp-3'}`}>
                      {item.content}
                    </p>

                    {/* Author and Read More */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <span className="text-sm font-semibold text-purple-600 bg-purple-50 px-3 py-1 rounded-full border border-purple-200">
                          By {item.author}
                        </span>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex items-center gap-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white border-blue-500 hover:from-blue-600 hover:to-blue-700 hover:border-blue-600 transition-all duration-300 shadow-md hover:shadow-lg transform hover:scale-105"
                        onClick={() => setExpandedItem(expandedItem === item.id ? null : item.id)}
                      >
                        {expandedItem === item.id ? 'Show Less' : 'Read More'}
                        {expandedItem === item.id ? <ChevronLeft className="h-4 w-4 rotate-90" /> : <ExternalLink className="h-4 w-4" />}
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Custom scrollbar styles */}
        <style jsx>{`
          .scrollbar-hide::-webkit-scrollbar {
            display: none;
          }
          .scrollbar-hide {
            -ms-overflow-style: none;
            scrollbar-width: none;
          }
          .line-clamp-2 {
            display: -webkit-box;
            -webkit-line-clamp: 2;
            -webkit-box-orient: vertical;
            overflow: hidden;
          }
          .line-clamp-3 {
            display: -webkit-box;
            -webkit-line-clamp: 3;
            -webkit-box-orient: vertical;
            overflow: hidden;
          }
        `}</style>
      </div>
    </section>
  )
}
