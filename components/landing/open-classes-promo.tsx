'use client'

import { Button } from '@/components/ui/button'
import { BookOpen, Calendar, Users, Clock, Video, User } from 'lucide-react'
import Link from 'next/link'
import { useState, useEffect } from 'react'
import { FeedbackForm } from './feedback-form'

interface OpenClass {
  id: string
  class_title?: string
  title?: string
  description?: string
  examiner?: { first_name: string, last_name: string }
  subject?: string
  grade?: string
  open_class_subjects?: { id: string, name: string, code: string }
  open_class_grades?: { id: string, name: string, level: string }
  class_date?: string
  start_time: string
  end_time?: string
  live_platform: string
  meeting_link: string
  access_type: string
  max_participants?: number
  current_participants?: number
  thumbnail_url?: string
}

export function OpenClassesPromo() {
  const [classes, setClasses] = useState<OpenClass[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchClasses = async () => {
      try {
        const response = await fetch('/api/open-classes/public')
        if (response.ok) {
          const data = await response.json()
          console.log('Carousel - Fetched classes:', data.classes?.length || 0)
          console.log('Carousel - Classes data:', data.classes)
          setClasses(data.classes || [])
        } else {
          console.error('Carousel - API response not OK:', response.status)
        }
      } catch (error) {
        console.error('Error fetching classes:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchClasses()
  }, [])

  const getRealTimeStatus = (classItem: OpenClass) => {
    const now = new Date()
    
    // Combine class_date and start_time to create proper datetime
    let startTime: Date
    if (classItem.class_date && classItem.start_time) {
      // Parse the date and time separately and combine them
      const datePart = new Date(classItem.class_date)
      const [hours, minutes] = classItem.start_time.split(':').map(Number)
      startTime = new Date(datePart)
      startTime.setHours(hours, minutes, 0, 0)
    } else if (classItem.start_time) {
      // Fallback to just start_time if class_date is not available
      startTime = new Date(classItem.start_time)
    } else {
      console.error('No valid date/time for class:', classItem.class_title || classItem.title)
      return 'ended'
    }
    
    // Check if startTime is valid
    if (isNaN(startTime.getTime())) {
      console.error('Invalid start_time for class:', classItem.class_title || classItem.title, {
        class_date: classItem.class_date,
        start_time: classItem.start_time
      })
      return 'ended' // Treat invalid dates as ended
    }
    
    const endTime = classItem.end_time ? new Date(classItem.end_time) : new Date(startTime.getTime() + 2 * 60 * 60 * 1000) // Default 2 hours

    console.log('Class timing check:', {
      classTitle: classItem.class_title || classItem.title,
      startTime: startTime.toISOString(),
      endTime: endTime.toISOString(),
      now: now.toISOString(),
      isLive: now >= startTime && now <= endTime,
      hoursUntilStart: Math.floor((startTime.getTime() - now.getTime()) / (1000 * 60 * 60))
    })

    if (now >= startTime && now <= endTime) {
      return 'live'
    } else if (now < startTime) {
      const hoursUntilStart = Math.floor((startTime.getTime() - now.getTime()) / (1000 * 60 * 60))
      if (hoursUntilStart < 24) {
        return 'upcoming'
      }
      return 'scheduled'
    }
    return 'ended'
  }

  const formatTime = (timeString: string) => {
    // Handle time string format like "14:30"
    if (!timeString) return 'No time'
    const [hours, minutes] = timeString.split(':').map(Number)
    if (isNaN(hours) || isNaN(minutes)) return 'Invalid time'
    
    const date = new Date()
    date.setHours(hours, minutes, 0, 0)
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })
  }

  const formatDate = (dateString: string) => {
    if (!dateString) return 'No date'
    const date = new Date(dateString)
    if (isNaN(date.getTime())) {
      return 'Invalid date'
    }
    const today = new Date()
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)

    if (date.toDateString() === today.toDateString()) {
      return 'Today'
    } else if (date.toDateString() === tomorrow.toDateString()) {
      return 'Tomorrow'
    }
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  }

  const [filteredClasses, setFilteredClasses] = useState<any[]>([])

  useEffect(() => {
    if (classes.length > 0) {
      const now = new Date()
      const filtered = classes
        .filter(classItem => {
          const status = getRealTimeStatus(classItem)
          const classDateTime = new Date(`${classItem.class_date}T${classItem.start_time}`)
          const hoursUntilClass = (classDateTime.getTime() - now.getTime()) / (1000 * 60 * 60)
          
          // Show ALL published classes (live, upcoming, scheduled, ended within 30 days)
          const isWithin30Days = hoursUntilClass <= 720 && hoursUntilClass > -720 // 30 days window
          const shouldShow = status === 'live' || status === 'upcoming' || status === 'scheduled' || isWithin30Days
          
          console.log('Class filter check:', {
            title: classItem.class_title || classItem.title,
            status,
            class_date: classItem.class_date,
            start_time: classItem.start_time,
            hoursUntilClass,
            shouldShow
          })
          
          return shouldShow
        })
        .sort((a, b) => {
          // Sort by class_date ascending (earliest first)
          const dateA = a.class_date ? new Date(a.class_date).getTime() : 0
          const dateB = b.class_date ? new Date(b.class_date).getTime() : 0
          return dateA - dateB
        })
        .slice(0, 20)
      
      setFilteredClasses(filtered)
    }
  }, [classes])

  return (
    <section id="open-classes" className="py-12 bg-gradient-to-br from-[#8ECAE6]/20 to-[#219EBC]/20">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-0">
          {/* LEFT COLUMN - 50% - Open Class + Feedback Form */}
          <div className="flex flex-col space-y-8 pr-0 lg:pr-8">
            {/* TOP: Open Class Content */}
            <div className="space-y-6">
              <h2 className="text-3xl font-bold text-[#023047] mb-4">
                🎓 Eliquick Open Class
              </h2>
              <p className="text-lg text-[#023047]/80 leading-relaxed">
                Discover and join live classes from expert examiners across Kenya. Learn new subjects, master difficult topics, and connect with students nationwide.
              </p>
              
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <BookOpen className="h-5 w-5 text-[#219EBC] flex-shrink-0 mt-1" />
                  <div>
                    <h3 className="font-semibold text-[#023047]">Expert-Led Sessions</h3>
                    <p className="text-[#023047]/70 text-sm">Learn from experienced examiners and subject matter experts</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Calendar className="h-5 w-5 text-[#219EBC] flex-shrink-0 mt-1" />
                  <div>
                    <h3 className="font-semibold text-[#023047]">Flexible Schedule</h3>
                    <p className="text-[#023047]/70 text-sm">Join live classes or watch recordings at your convenience</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Users className="h-5 w-5 text-[#219EBC] flex-shrink-0 mt-1" />
                  <div>
                    <h3 className="font-semibold text-[#023047]">Community Learning</h3>
                    <p className="text-[#023047]/70 text-sm">Connect with students from across the country</p>
                  </div>
                </div>
              </div>
              
              <Link href="/open-classes">
                <Button
                  size="lg"
                  className="bg-[#219EBC] hover:bg-[#023047] text-white px-6 py-3 rounded-lg font-semibold shadow-lg"
                >
                  Explore Open Classes
                </Button>
              </Link>
            </div>

            {/* BOTTOM: Feedback Form */}
            <div className="bg-white/95 backdrop-blur-sm rounded-xl shadow-lg p-5 border border-[#219EBC]/30">
              <div className="text-center mb-4">
                <h2 className="text-xl font-bold text-[#023047] mb-2">
                  We appreciate your feedback.
                </h2>
                <p className="text-sm text-[#023047]/80">
                  We are always looking for ways to improve your experience. Please take a moment to evaluate and tell us what you think.
                </p>
              </div>
              <FeedbackForm />
            </div>
          </div>

          {/* RIGHT COLUMN - 50% - Empty State Message Only */}
          <div className="relative h-[500px] overflow-hidden rounded-xl shadow-2xl bg-white pl-0 lg:pl-8">
            {loading ? (
              <div className="flex items-center justify-center h-full">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#219EBC]"></div>
              </div>
            ) : filteredClasses.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-[#023047]/60 p-8">
                <div className="text-center space-y-4">
                  <div className="w-16 h-16 mx-auto bg-[#219EBC]/10 rounded-full flex items-center justify-center mb-4">
                    <Video className="h-8 w-8 text-[#219EBC]" />
                  </div>
                  <p className="text-2xl font-semibold text-[#023047]">No live or upcoming classes at the moment</p>
                  <p className="text-[#023047]/70">Explore our recorded lessons while you wait.</p>
                </div>
              </div>
            ) : (
              <div className="relative h-full overflow-hidden">
                <div 
                  className="space-y-3"
                  style={{
                    animation: 'scrollUp 10s linear infinite'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.animationPlayState = 'paused'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.animationPlayState = 'running'
                  }}
                >
                  {filteredClasses.map((classItem) => {
                      const status = getRealTimeStatus(classItem)
                      return (
                        <Link
                          key={classItem.id}
                          href={`/open-classes?class=${classItem.id}`}
                          className="block p-3 bg-gradient-to-r from-[#8ECAE6]/30 to-[#219EBC]/30 rounded-lg hover:from-[#8ECAE6]/50 hover:to-[#219EBC]/50 transition-all duration-300 border border-[#219EBC]/30 hover:border-[#219EBC] hover:shadow-md"
                        >
                          <div className="flex items-start gap-3">
                            {/* Thumbnail */}
                            <div className="flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden bg-gradient-to-br from-[#8ECAE6]/30 to-[#219EBC]/30">
                              {classItem.thumbnail_url ? (
                                <img
                                  src={classItem.thumbnail_url}
                                  alt={classItem.title}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                  <Video className="h-6 w-6 text-[#219EBC]" />
                                </div>
                              )}
                            </div>
                            
                            {/* Content */}
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-2">
                                {status === 'live' && (
                                  <span className="px-2 py-1 bg-[#FB8500] text-white text-xs font-bold rounded-full animate-pulse flex items-center gap-1">
                                    <Video className="h-3 w-3" />
                                    LIVE
                                  </span>
                                )}
                                {status === 'upcoming' && (
                                  <span className="px-2 py-1 bg-[#FFB703] text-[#023047] text-xs font-semibold rounded-full">
                                    Upcoming
                                  </span>
                                )}
                              </div>
                              <h4 className="font-semibold text-[#023047] text-sm mb-1 line-clamp-2">
                                {classItem.class_title || classItem.title}
                              </h4>
                              <div className="flex items-center gap-2 text-xs text-[#023047]/70">
                                <User className="h-3 w-3" />
                                <span className="truncate">
                                  {classItem.examiner 
                                    ? `${classItem.examiner.first_name} ${classItem.examiner.last_name}`
                                    : 'Expert Examiner'
                                  }
                                </span>
                              </div>
                              <div className="flex items-center gap-2 text-xs text-[#023047]/70 mt-1">
                                <Clock className="h-3 w-3" />
                                <span>
                                  {classItem.class_date ? formatDate(classItem.class_date) : 'No date'} at {classItem.start_time ? formatTime(classItem.start_time) : 'No time'}
                                </span>
                              </div>
                              {(classItem.open_class_subjects?.name || classItem.subject) && (
                                <div className="mt-2 text-xs text-[#219EBC] font-medium">
                                  {classItem.open_class_subjects?.name || classItem.subject}
                                  {(classItem.open_class_grades?.name || classItem.grade) && ` • ${classItem.open_class_grades?.name || classItem.grade}`}
                                </div>
                              )}
                            </div>
                          </div>
                        </Link>
                      )
                    })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <style jsx global>{`
        @keyframes scrollUp {
          0% {
            transform: translateY(100%);
          }
          100% {
            transform: translateY(-100%);
          }
        }
      `}</style>
    </section>
  )
}
