'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@supabase/supabase-js'
import { Building2, Mail, Phone, Calendar, ExternalLink } from 'lucide-react'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export default function PartnersPage() {
  const [partners, setPartners] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchPartners()
  }, [])

  const fetchPartners = async () => {
    try {
      const { data } = await supabase
        .from('partnership_applications')
        .select('*')
        .eq('status', 'Approved')
        .order('submitted_at', { ascending: false })

      if (data) setPartners(data)
    } catch (error) {
      console.error('Error fetching partners:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-smile-lavender">
      {/* Header */}
      <div className="bg-smile-purple text-white py-16">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Our Partners</h1>
          <p className="text-lg md:text-xl opacity-90 max-w-2xl mx-auto">
            We collaborate with organizations, institutions, and businesses to create impactful partnerships and expand our reach together
          </p>
        </div>
      </div>

      {/* Partners Grid */}
      <div className="container mx-auto px-4 py-16">
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-smile-purple mx-auto"></div>
            <p className="mt-4 text-smile-charcoal/60">Loading partners...</p>
          </div>
        ) : partners.length === 0 ? (
          <div className="text-center py-12">
            <Building2 className="w-16 h-16 mx-auto mb-4 text-smile-purple/30" />
            <h3 className="text-xl font-semibold text-smile-charcoal mb-2">No partners yet</h3>
            <p className="text-smile-charcoal/60 mb-6">Our approved partners will be displayed here</p>
            <a
              href="/partner"
              className="inline-block bg-smile-purple hover:bg-smile-purple/90 text-white px-6 py-3 rounded-full font-semibold transition-all"
            >
              Become a Partner
            </a>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {partners.map((partner) => (
              <div
                key={partner.id}
                className="bg-white rounded-xl shadow-md hover:shadow-lg transition-all p-6 border border-smile-purple/10"
              >
                <div className="flex items-start gap-4 mb-4">
                  {partner.logo_url ? (
                    <img
                      src={partner.logo_url}
                      alt={partner.organization_name}
                      className="w-16 h-16 object-contain rounded-lg"
                    />
                  ) : (
                    <div className="w-16 h-16 bg-smile-purple/10 rounded-full flex items-center justify-center flex-shrink-0">
                      <Building2 className="w-8 h-8 text-smile-purple" />
                    </div>
                  )}
                  <div>
                    <h3 className="text-lg font-bold text-smile-charcoal">{partner.organization_name}</h3>
                    <p className="text-sm text-smile-charcoal/60">{partner.organization_type}</p>
                  </div>
                </div>

                <p className="text-smile-charcoal/70 mb-4 line-clamp-3">
                  {partner.description}
                </p>

                <div className="pt-4 border-t border-smile-charcoal/10">
                  <div className="inline-block bg-smile-green/10 text-smile-green px-3 py-1 rounded-full text-sm font-medium">
                    {partner.partnership_type}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* CTA Section */}
      <div className="bg-white py-16">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold text-smile-charcoal mb-4">Interested in Partnering With Us?</h2>
          <p className="text-lg text-smile-charcoal/70 mb-8 max-w-2xl mx-auto">
            Join our network of partners working together to empower communities and create lasting change
          </p>
          <a
            href="/partner"
            className="inline-block bg-smile-purple hover:bg-smile-purple/90 text-white px-8 py-4 rounded-full font-semibold transition-all"
          >
            <ExternalLink className="inline w-5 h-5 mr-2" />
            Apply to Partner
          </a>
        </div>
      </div>
    </div>
  )
}
