'use client'

import { useState, useEffect } from 'react'
import { ChevronLeft, ChevronRight, Mail, Phone } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { createClient } from '@supabase/supabase-js'

interface TeamMember {
  id: string
  full_name: string
  email: string
  phone: string
  role: string
  position: string
  short_description: string
  full_bio: string
  image_url: string
}

export function SmileTeam() {
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([])
  const [scrollIndex, setScrollIndex] = useState(0)
  const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null)

  useEffect(() => {
    const fetchTeamMembers = async () => {
      try {
        const supabase = createClient(
          process.env.NEXT_PUBLIC_SUPABASE_URL!,
          process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
        )
        const { data } = await supabase
          .from('team_members')
          .select('*')
          .eq('is_active', true)
          .order('display_order')

        if (data) {
          setTeamMembers(data)
        }
      } catch (error) {
        console.error('Error fetching team members:', error)
      }
    }
    fetchTeamMembers()
  }, [])

  const scrollLeft = () => {
    setScrollIndex((prev) => Math.max(0, prev - 1))
  }

  const scrollRight = () => {
    setScrollIndex((prev) => Math.min(teamMembers.length - 1, prev + 1))
  }

  return (
    <section className="py-20 bg-smile-lavender">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-smile-charcoal mb-4">
            Meet Our Team
          </h2>
          <p className="text-lg text-smile-charcoal/70 max-w-3xl mx-auto">
            The dedicated individuals driving our mission forward
          </p>
        </div>

        {/* Team Members Horizontal Scroll */}
        {teamMembers.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-smile-charcoal/60 text-lg">Team members will be displayed here.</p>
            <p className="text-smile-charcoal/40 text-sm mt-2">Check back soon!</p>
          </div>
        ) : (
          <div className="relative">
            <button
              onClick={scrollLeft}
              disabled={scrollIndex === 0}
              className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white shadow-lg rounded-full p-3 hover:bg-smile-purple hover:text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>

            <div className="overflow-hidden mx-12">
              <div
                className="flex gap-8 transition-transform duration-500"
                style={{ transform: `translateX(-${scrollIndex * 360}px)` }}
              >
                {teamMembers.map((member) => (
                  <div
                    key={member.id}
                    className="flex-shrink-0 w-80 bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 border border-gray-100 hover:border-smile-purple/30"
                  >
                    {/* Circular Image */}
                    <div className="relative h-48 bg-gradient-to-br from-smile-lavender to-smile-mint flex items-center justify-center">
                      {member.image_url ? (
                        <img
                          src={member.image_url}
                          alt={member.full_name}
                          className="w-32 h-32 rounded-full object-cover border-4 border-white shadow-lg"
                        />
                      ) : (
                        <div className="w-32 h-32 rounded-full bg-smile-purple/20 flex items-center justify-center border-4 border-white">
                          <span className="text-4xl">👤</span>
                        </div>
                      )}
                    </div>

                    {/* Member Info */}
                    <div className="p-6 text-center">
                      <h3 className="text-xl font-bold text-smile-purple mb-1">
                        {member.role}
                      </h3>
                      <h4 className="text-lg font-semibold text-smile-charcoal mb-3">
                        {member.full_name}
                      </h4>
                      {member.position && (
                        <p className="text-sm text-smile-yellow font-medium mb-3">
                          {member.position}
                        </p>
                      )}
                      <p className="text-smile-charcoal/70 text-sm leading-relaxed mb-4 line-clamp-3">
                        {member.short_description}
                      </p>
                      
                      {/* Contact Info */}
                      <div className="flex justify-center gap-4 mb-4">
                        {member.email && (
                          <a
                            href={`mailto:${member.email}`}
                            className="text-smile-purple hover:text-smile-green transition-colors"
                          >
                            <Mail className="w-4 h-4" />
                          </a>
                        )}
                        {member.phone && (
                          <a
                            href={`tel:${member.phone}`}
                            className="text-smile-purple hover:text-smile-green transition-colors"
                          >
                            <Phone className="w-4 h-4" />
                          </a>
                        )}
                      </div>

                      <button
                        onClick={() => setSelectedMember(member)}
                        className="w-full bg-smile-purple hover:bg-smile-green text-white py-2 rounded-lg font-semibold transition-colors"
                      >
                        Read More
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <button
              onClick={scrollRight}
              disabled={scrollIndex >= teamMembers.length - 1}
              className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white shadow-lg rounded-full p-3 hover:bg-smile-purple hover:text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </div>
        )}
      </div>

      {/* Read More Modal */}
      {selectedMember && (
        <Dialog open={!!selectedMember} onOpenChange={() => setSelectedMember(null)}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold text-smile-charcoal">
                {selectedMember.full_name}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              {selectedMember.image_url && (
                <div className="flex justify-center">
                  <img
                    src={selectedMember.image_url}
                    alt={selectedMember.full_name}
                    className="w-48 h-48 rounded-full object-cover border-4 border-smile-purple"
                  />
                </div>
              )}
              <div className="text-center">
                <p className="text-xl font-bold text-smile-purple">{selectedMember.role}</p>
                {selectedMember.position && (
                  <p className="text-smile-yellow font-medium">{selectedMember.position}</p>
                )}
              </div>
              <div className="text-smile-charcoal/80 leading-relaxed whitespace-pre-line">
                {selectedMember.full_bio || selectedMember.short_description}
              </div>
              {(selectedMember.email || selectedMember.phone) && (
                <div className="pt-4 border-t">
                  <h4 className="font-semibold text-smile-charcoal mb-2">Contact</h4>
                  {selectedMember.email && (
                    <p className="text-sm text-smile-charcoal/70">
                      <span className="font-medium">Email:</span> {selectedMember.email}
                    </p>
                  )}
                  {selectedMember.phone && (
                    <p className="text-sm text-smile-charcoal/70">
                      <span className="font-medium">Phone:</span> {selectedMember.phone}
                    </p>
                  )}
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>
      )}
    </section>
  )
}
