'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@supabase/supabase-js'
import { User, Briefcase, Users, Crown, Building2, HeartHandshake } from 'lucide-react'
import Image from 'next/image'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

type LeadershipProfile = {
  id: string
  full_name: string
  profile_photo_url: string | null
  category: string
  position_title: string
  department: string | null
  short_biography: string | null
  linkedin_url: string | null
  display_order: number
}

const CATEGORY_ORDER = ['patron', 'board_of_directors', 'executive_leadership', 'staff_management', 'foundation_members', 'volunteers']

const CATEGORY_CONFIG = {
  patron: {
    title: 'Our Patron',
    icon: Crown,
    color: 'bg-smile-green',
    textSize: 'text-2xl'
  },
  board_of_directors: {
    title: 'Board of Directors',
    icon: Building2,
    color: 'bg-smile-purple',
    textSize: 'text-xl'
  },
  executive_leadership: {
    title: 'Executive Leadership',
    icon: Briefcase,
    color: 'bg-smile-green',
    textSize: 'text-xl'
  },
  staff_management: {
    title: 'Staff & Management',
    icon: Users,
    color: 'bg-smile-purple',
    textSize: 'text-xl'
  },
  foundation_members: {
    title: 'Foundation Members',
    icon: HeartHandshake,
    color: 'bg-smile-lavender',
    textSize: 'text-lg'
  },
  volunteers: {
    title: 'Our Volunteers',
    icon: HeartHandshake,
    color: 'bg-smile-lavender',
    textSize: 'text-lg'
  }
}

export function SmileLeadership() {
  const [profiles, setProfiles] = useState<LeadershipProfile[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchProfiles = async () => {
      try {
        const { data } = await supabase
          .from('leadership_profiles')
          .select('*')
          .eq('is_published', true)
          .eq('is_active', true)
          .order('display_order', { ascending: true })

        if (data) {
          // Sort by category order, then by display order
          const sorted = data.sort((a, b) => {
            const aIndex = CATEGORY_ORDER.indexOf(a.category)
            const bIndex = CATEGORY_ORDER.indexOf(b.category)
            if (aIndex !== bIndex) return aIndex - bIndex
            return a.display_order - b.display_order
          })
          setProfiles(sorted)
        }
      } catch (error) {
        console.error('Error fetching leadership profiles:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchProfiles()
  }, [])

  const getProfilesByCategory = (category: string) => {
    return profiles.filter(p => p.category === category)
  }

  const ProfileCard = ({ profile, size = 'normal' }: { profile: LeadershipProfile, size?: 'large' | 'normal' | 'compact' }) => {
    const Icon = User

    if (size === 'compact') {
      return (
        <div className="flex flex-col items-center p-4 bg-white rounded-lg shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
          <div className="w-16 h-16 rounded-full bg-smile-lavender flex items-center justify-center mb-2 overflow-hidden">
            {profile.profile_photo_url ? (
              <Image
                src={profile.profile_photo_url}
                alt={profile.full_name}
                width={64}
                height={64}
                className="w-full h-full object-cover"
                loading="lazy"
              />
            ) : (
              <Icon className="w-8 h-8 text-smile-purple" />
            )}
          </div>
          <h3 className="text-sm font-semibold text-smile-charcoal text-center">{profile.full_name}</h3>
          <p className="text-xs text-smile-purple font-medium text-center">{profile.position_title}</p>
        </div>
      )
    }

    if (size === 'large') {
      return (
        <div className="bg-white rounded-xl shadow-lg p-8 text-center border-t-4 border-smile-green max-w-2xl mx-auto">
          <div className="w-32 h-32 rounded-full bg-smile-lavender flex items-center justify-center mx-auto mb-6 overflow-hidden">
            {profile.profile_photo_url ? (
              <Image
                src={profile.profile_photo_url}
                alt={profile.full_name}
                width={128}
                height={128}
                className="w-full h-full object-cover"
                loading="lazy"
              />
            ) : (
              <Icon className="w-16 h-16 text-smile-purple" />
            )}
          </div>
          <h3 className="text-2xl font-bold text-smile-charcoal mb-2">{profile.full_name}</h3>
          <p className="text-lg font-semibold text-smile-green mb-4">{profile.position_title}</p>
          {profile.short_biography && (
            <p className="text-smile-charcoal/70 leading-relaxed">{profile.short_biography}</p>
          )}
        </div>
      )
    }

    return (
      <div className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow">
        <div className="w-24 h-24 rounded-full bg-smile-lavender flex items-center justify-center mx-auto mb-4 overflow-hidden">
          {profile.profile_photo_url ? (
            <Image
              src={profile.profile_photo_url}
              alt={profile.full_name}
              width={96}
              height={96}
              className="w-full h-full object-cover"
              loading="lazy"
            />
          ) : (
            <Icon className="w-12 h-12 text-smile-purple" />
          )}
        </div>
        <h3 className="text-lg font-bold text-smile-charcoal text-center mb-1">{profile.full_name}</h3>
        <p className="text-sm font-semibold text-smile-purple text-center">{profile.position_title}</p>
        {profile.department && (
          <p className="text-xs text-smile-charcoal/60 text-center mt-1">{profile.department}</p>
        )}
      </div>
    )
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-smile-purple mx-auto mb-4"></div>
          <p className="text-smile-charcoal/60">Loading leadership profiles...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-smile-lavender/20 to-white">
      {/* Hero Section */}
      <div className="bg-smile-purple text-white py-16 px-4">
        <div className="container mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Our Leadership & Team</h1>
          <p className="text-lg md:text-xl text-white/90 max-w-3xl mx-auto leading-relaxed">
            Meet the dedicated individuals whose leadership, commitment and service drive the mission of Smile & Shine Foundation. Together, we work towards creating meaningful and lasting change in our communities.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        {CATEGORY_ORDER.map((category) => {
          const categoryProfiles = getProfilesByCategory(category)
          const config = CATEGORY_CONFIG[category as keyof typeof CATEGORY_CONFIG]
          const Icon = config.icon

          if (categoryProfiles.length === 0) return null

          return (
            <div key={category} className="mb-16">
              <div className="flex items-center gap-3 mb-8">
                <div className={`p-3 rounded-lg ${config.color}`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <h2 className={`font-bold text-smile-charcoal ${config.textSize}`}>{config.title}</h2>
              </div>

              {category === 'patron' && (
                <div className="flex justify-center">
                  <ProfileCard profile={categoryProfiles[0]} size="large" />
                </div>
              )}

              {category === 'executive_leadership' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
                  {categoryProfiles.map((profile) => (
                    <ProfileCard key={profile.id} profile={profile} size="large" />
                  ))}
                </div>
              )}

              {(category === 'board_of_directors' || category === 'staff_management') && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {categoryProfiles.map((profile) => (
                    <ProfileCard key={profile.id} profile={profile} size="normal" />
                  ))}
                </div>
              )}

              {(category === 'foundation_members' || category === 'volunteers') && (
                <div className="flex flex-wrap gap-4 justify-center">
                  {categoryProfiles.map((profile) => (
                    <ProfileCard key={profile.id} profile={profile} size="compact" />
                  ))}
                </div>
              )}
            </div>
          )
        })}

        {profiles.length === 0 && (
          <div className="text-center py-16">
            <Users className="w-16 h-16 text-smile-purple/30 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-smile-charcoal mb-2">No Leadership Profiles Yet</h3>
            <p className="text-smile-charcoal/60">Leadership profiles will be displayed here once published.</p>
          </div>
        )}
      </div>
    </div>
  )
}
