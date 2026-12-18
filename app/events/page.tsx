'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Calendar, MapPin, Video, Users, Filter, ArrowRight, Clock } from 'lucide-react'
import Link from 'next/link'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

interface Event {
  id: string
  title: string
  description: string
  image_url: string | null
  date: string
  time: string
  location: string
  event_type: 'online' | 'physical' | 'hybrid'
  registration_link: string | null
  organizer: string
  category: string
  is_active: boolean
}

const CATEGORIES = ['All', 'Webinar', 'School Visit', 'Podcast', 'Training', 'Conference', 'Workshop', 'Celebration', 'Others']

export default function EventsPage() {
  const [events, setEvents] = useState<Event[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [selectedCategory, setSelectedCategory] = useState('All')

  useEffect(() => {
    fetchEvents()
  }, [selectedCategory])

  const fetchEvents = async () => {
    setIsLoading(true)
    try {
      let query = supabase.from('events').select('*').eq('is_active', true).order('date', { ascending: true })
      
      if (selectedCategory !== 'All') {
        query = query.eq('category', selectedCategory)
      }
      
      const { data } = await query
      if (data) setEvents(data)
    } catch (error) {
      console.error('Error fetching events:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })
  }

  const getEventTypeBadge = (type: string) => {
    switch (type) {
      case 'online':
        return <span className="bg-pink-100 text-pink-600 px-2 py-1 rounded-full text-xs font-medium">Online</span>
      case 'physical':
        return <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded-full text-xs font-medium">Physical</span>
      case 'hybrid':
        return <span className="bg-pink-50 text-pink-500 px-2 py-1 rounded-full text-xs font-medium">Hybrid</span>
      default:
        return null
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-white">
      {/* Header */}
      <div className="bg-pink-500 border-b border-pink-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <h1 className="text-4xl font-bold text-white mb-2">Events</h1>
          <p className="text-lg text-white/90">
            Join our webinars, school visits, podcasts, and educational events
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Category Filter */}
        <div className="mb-8 flex flex-wrap items-center gap-3">
          <Filter className="h-5 w-5 text-pink-500" />
          {CATEGORIES.map((category) => (
            <Button
              key={category}
              variant={selectedCategory === category ? 'default' : 'outline'}
              onClick={() => setSelectedCategory(category)}
              className={`text-sm font-medium ${
                selectedCategory === category 
                  ? 'bg-pink-500 hover:bg-pink-600 text-white' 
                  : 'border-gray-400 text-gray-700 hover:bg-gray-100'
              }`}
            >
              {category}
            </Button>
          ))}
        </div>

        {isLoading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500 mx-auto mb-4"></div>
            <p className="text-gray-700">Loading events...</p>
          </div>
        ) : events.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <p className="text-gray-600">No events found for this category. Check back soon!</p>
            </CardContent>
          </Card>
        ) : (
          <>
            {/* Featured Event */}
            {events.length > 0 && (
              <Card className="mb-12 border-2 border-pink-200 shadow-xl overflow-hidden">
                <CardContent className="p-0">
                  {events[0].image_url && (
                    <img
                      src={events[0].image_url}
                      alt={events[0].title}
                      className="w-full h-80 object-cover"
                    />
                  )}
                  <div className="p-8">
                    <div className="flex items-center gap-2 text-sm mb-3">
                      {getEventTypeBadge(events[0].event_type)}
                      <span className="bg-pink-100 text-pink-600 px-3 py-1 rounded-full font-medium">Featured</span>
                      <span className="text-pink-600 font-semibold">{events[0].category}</span>
                    </div>
                    <h2 className="text-3xl font-bold text-gray-900 mb-4">{events[0].title}</h2>
                    <p className="text-gray-700 mb-6 line-clamp-3">
                      {events[0].description}
                    </p>
                    <div className="flex flex-wrap gap-4 text-sm text-gray-600 mb-6">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-pink-600" />
                        <span className="text-gray-900">{formatDate(events[0].date)}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-pink-600" />
                        <span className="text-gray-900">{events[0].time}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        {events[0].event_type === 'online' || events[0].event_type === 'hybrid' ? (
                          <Video className="h-4 w-4 text-pink-600" />
                        ) : (
                          <MapPin className="h-4 w-4 text-pink-600" />
                        )}
                        <span className="text-gray-900">{events[0].location}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Users className="h-4 w-4 text-pink-600" />
                        <span className="text-gray-900">Organized by {events[0].organizer}</span>
                      </div>
                    </div>
                    {events[0].registration_link && (
                      <Button asChild className="bg-pink-500 hover:bg-pink-600 text-white">
                        <Link href={events[0].registration_link} target="_blank" rel="noopener noreferrer">
                          Register Now <ArrowRight className="ml-2 h-4 w-4" />
                        </Link>
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Events Grid */}
            {events.length > 1 && (
              <>
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Upcoming Events</h2>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {events.slice(1).map((event) => (
                    <Card key={event.id} className="hover:shadow-xl transition-shadow border-pink-100 overflow-hidden">
                      <CardContent className="p-0">
                        {event.image_url && (
                          <img
                            src={event.image_url}
                            alt={event.title}
                            className="w-full h-48 object-cover"
                          />
                        )}
                        <div className="p-5">
                          <div className="flex items-center gap-2 text-xs mb-3">
                            {getEventTypeBadge(event.event_type)}
                            <span className="bg-pink-100 text-pink-600 px-2 py-1 rounded font-medium">
                              {formatDate(event.date)}
                            </span>
                          </div>
                          <h3 className="text-lg font-bold text-gray-900 mb-2 line-clamp-2">{event.title}</h3>
                          <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                            {event.description}
                          </p>
                          <div className="flex flex-wrap gap-2 text-xs text-gray-500 mb-4">
                            <div className="flex items-center gap-1">
                              <Clock className="h-3 w-3 text-pink-500" />
                              <span>{event.time}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              {event.event_type === 'online' || event.event_type === 'hybrid' ? (
                                <Video className="h-3 w-3 text-pink-500" />
                              ) : (
                                <MapPin className="h-3 w-3 text-pink-500" />
                              )}
                              <span className="truncate max-w-[100px]">{event.location}</span>
                            </div>
                          </div>
                          {event.registration_link ? (
                            <Button asChild variant="outline" className="w-full border-pink-500 text-pink-500 hover:bg-pink-500 hover:text-white">
                              <Link href={event.registration_link} target="_blank" rel="noopener noreferrer">
                                REGISTER <ArrowRight className="ml-2 h-4 w-4" />
                              </Link>
                            </Button>
                          ) : (
                            <Button disabled variant="outline" className="w-full border-gray-300 text-gray-300">
                              Registration Closed
                            </Button>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </>
            )}

            {/* Newsletter */}
            <Card className="mt-12 bg-pink-50 border-pink-200 shadow-xl">
              <CardContent className="p-8">
                <h3 className="text-2xl font-bold text-gray-900 mb-2">Subscribe to Event Updates</h3>
                <p className="text-gray-600 mb-6">
                  Get notified about upcoming webinars, school visits, and educational events.
                </p>
                <div className="flex flex-col sm:flex-row gap-4">
                  <input
                    type="email"
                    placeholder="Enter your email"
                    className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 bg-white text-gray-900"
                  />
                  <Button className="bg-pink-500 hover:bg-pink-600 text-white">Subscribe</Button>
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </div>
  )
}
