'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { 
  School, 
  Phone, 
  Mail, 
  MapPin, 
  MessageSquare,
  Facebook,
  Twitter,
  Instagram,
  Linkedin,
  Youtube,
  ExternalLink
} from 'lucide-react'
import { FeedbackForm } from './feedback-form'

interface LandingPageSettings {
  facebookUrl?: string
  twitterUrl?: string
  linkedinUrl?: string
  instagramUrl?: string
  youtubeUrl?: string
  contactEmail?: string
  contactPhone?: string
  contactAddress?: string
}

interface FooterData {
  logo?: {
    logo_url: string
    logo_alt: string
    company_name: string
    tagline: string
  }
  contact?: {
    phone: string
    email: string
    address: string
    whatsapp: string
    show_phone: boolean
    show_email: boolean
    show_address: boolean
    show_whatsapp: boolean
  }
  social?: {
    facebook: { url: string; active: boolean }
    twitter: { url: string; active: boolean }
    instagram: { url: string; active: boolean }
    linkedin: { url: string; active: boolean }
    youtube: { url: string; active: boolean }
  }
  quick_links?: {
    [key: string]: { title: string; url: string; active: boolean }
  }
  legal?: {
    copyright: string
    privacy_policy: { title: string; url: string; active: boolean }
    terms_of_service: { title: string; url: string; active: boolean }
    cookie_policy: { title: string; url: string; active: boolean }
  }
}

export function Footer() {
  const [footerData, setFooterData] = useState<FooterData>({})
  const [landingPageSettings, setLandingPageSettings] = useState<LandingPageSettings>({})
  const [isLoading, setIsLoading] = useState(true)

  // Fetch footer data from API
  const fetchFooterData = async () => {
    try {
      const response = await fetch('/api/footer')
      if (!response.ok) throw new Error('Failed to fetch footer data')
      
      const data = await response.json()
      setFooterData(data)
    } catch (error) {
      console.error('Error fetching footer data:', error)
      // Fallback to empty object if API fails
      setFooterData({})
    } finally {
      setIsLoading(false)
    }
  }

  // Fetch footer data on mount and set up real-time updates
  useEffect(() => {
    fetchFooterData()
    
    // Set up interval for real-time updates - refresh every 10 seconds
    const interval = setInterval(fetchFooterData, 10000)
    
    return () => clearInterval(interval)
  }, [])

  // Fetch landing page settings for social media links
  useEffect(() => {
    const fetchLandingPageSettings = async () => {
      try {
        const response = await fetch('/api/landing-page-settings')
        if (response.ok) {
          const data = await response.json()
          setLandingPageSettings(data)
        }
      } catch (error) {
        console.error('Error fetching landing page settings:', error)
      }
    }

    fetchLandingPageSettings()
    
    // Listen for settings updates
    const handleSettingsUpdate = () => {
      fetchLandingPageSettings()
    }

    window.addEventListener('landing-page-settings-updated', handleSettingsUpdate)
    
    return () => {
      window.removeEventListener('landing-page-settings-updated', handleSettingsUpdate)
    }
  }, [])

  // Add global event listener for footer updates
  useEffect(() => {
    const handleFooterUpdate = () => {
      fetchFooterData()
    }

    // Listen for custom footer update events
    window.addEventListener('footer-updated', handleFooterUpdate)
    
    return () => {
      window.removeEventListener('footer-updated', handleFooterUpdate)
    }
  }, [])

  // Use footer data from API or empty object
  const logo = footerData.logo || {}
  const contact = footerData.contact || {}
  const social = footerData.social || {}
  const quickLinks = footerData.quick_links || {}
  const legal = footerData.legal || {}

  // Use landing page settings for social media links if footer social is not set
  const socialLinks = {
    facebook: social.facebook?.url || landingPageSettings.facebookUrl || '',
    twitter: social.twitter?.url || landingPageSettings.twitterUrl || '',
    instagram: social.instagram?.url || landingPageSettings.instagramUrl || '',
    linkedin: social.linkedin?.url || landingPageSettings.linkedinUrl || '',
    youtube: social.youtube?.url || landingPageSettings.youtubeUrl || '',
    facebookActive: social.facebook?.active ?? true,
    twitterActive: social.twitter?.active ?? true,
    instagramActive: social.instagram?.active ?? true,
    linkedinActive: social.linkedin?.active ?? true,
    youtubeActive: social.youtube?.active ?? true
  }

  if (isLoading) {
    return (
      <footer className="bg-gray-900 text-white">
        <div className="px-4 sm:px-6 lg:px-8 py-12">
          <div className="max-w-6xl mx-auto">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mx-auto mb-4"></div>
              <p>Loading footer...</p>
            </div>
          </div>
        </div>
      </footer>
    )
  }

  return (
    <footer className="bg-gray-900 text-white">
      <div className="px-4 sm:px-6 lg:px-8 py-12">
        <div className="max-w-6xl mx-auto">
          {/* Main Footer */}
          <div className="grid md:grid-cols-4 lg:grid-cols-5 gap-8 mb-8">
            {/* Brand */}
            <div>
              <div className="flex items-center gap-2 font-bold text-lg mb-4">
                {logo.logo_url ? (
                  <img 
                    src={logo.logo_url} 
                    alt={logo.logo_alt}
                    className="h-8 w-auto"
                  />
                ) : (
                  <School className="h-6 w-6 text-blue-400" />
                )}
                {logo.company_name || 'Eliquick Academy'}
              </div>
              <p className="text-sm text-gray-300 mb-6">
                {logo.tagline || 'One Platform.Every Learning Possibility'}
              </p>

              {/* Contact Info */}
              <div className="space-y-2">
                {contact.show_phone && (contact.phone || landingPageSettings.contactPhone) && (
                  <div className="flex items-center gap-2 text-sm text-gray-300">
                    <Phone className="h-4 w-4" />
                    <a href={`tel:${contact.phone || landingPageSettings.contactPhone}`} className="hover:text-white transition-colors">
                      {contact.phone || landingPageSettings.contactPhone}
                    </a>
                  </div>
                )}
                {contact.show_email && (contact.email || landingPageSettings.contactEmail) && (
                  <div className="flex items-center gap-2 text-sm text-gray-300">
                    <Mail className="h-4 w-4" />
                    <a href={`mailto:${contact.email || landingPageSettings.contactEmail}`} className="hover:text-white transition-colors">
                      {contact.email || landingPageSettings.contactEmail}
                    </a>
                  </div>
                )}
                {contact.show_address && (contact.address || landingPageSettings.contactAddress) && (
                  <div className="flex items-center gap-2 text-sm text-gray-300">
                    <MapPin className="h-4 w-4" />
                    <span>{contact.address || landingPageSettings.contactAddress}</span>
                  </div>
                )}
                {contact.show_whatsapp && contact.whatsapp && (
                  <div className="flex items-center gap-2 text-sm text-gray-300">
                    <MessageSquare className="h-4 w-4 text-green-500" />
                    <a 
                      href={`https://wa.me/${contact.whatsapp.replace(/\D/g, '')}`} 
                      className="hover:text-white transition-colors"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      WhatsApp
                    </a>
                  </div>
                )}
              </div>
            </div>

            {/* Features */}
            <div>
              <h4 className="font-semibold mb-4">Features</h4>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link href="/student" className="text-gray-300 hover:text-white transition-colors">
                    Student Dashboard
                  </Link>
                </li>
                <li>
                  <Link href="/teacher" className="text-gray-300 hover:text-white transition-colors">
                    Teacher Tools
                  </Link>
                </li>
                <li>
                  <Link href="/parent" className="text-gray-300 hover:text-white transition-colors">
                    Parent Access
                  </Link>
                </li>
                <li>
                  <Link href="/superadmin/analytics" className="text-gray-300 hover:text-white transition-colors">
                    Analytics
                  </Link>
                </li>
              </ul>
            </div>

            {/* Company */}
            <div>
              <h4 className="font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link href="/#about" className="text-gray-300 hover:text-white transition-colors">
                    About
                  </Link>
                </li>
                <li>
                  <Link href="/blog" className="text-gray-300 hover:text-white transition-colors">
                    Blog
                  </Link>
                </li>
                <li>
                  <Link href="/careers" className="text-gray-300 hover:text-white transition-colors">
                    Careers
                  </Link>
                </li>
                <li>
                  <Link href="/#contact" className="text-gray-300 hover:text-white transition-colors">
                    Contact
                  </Link>
                </li>
                <li>
                  <Link href="/knowledge-base" className="text-gray-300 hover:text-white transition-colors">
                    Knowledge Base
                  </Link>
                </li>
              </ul>
            </div>

            {/* Quick Links */}
            <div>
              <h4 className="font-semibold mb-4">Quick Links</h4>
              <ul className="space-y-2 text-sm">
                {Object.entries(quickLinks)
                  .filter(([_, data]) => data.active)
                  .map(([key, data]) => (
                    <li key={key}>
                      <Link 
                        href={data.url} 
                        className="text-gray-300 hover:text-white transition-colors"
                      >
                        {data.title}
                      </Link>
                    </li>
                  ))}
              </ul>
            </div>

            {/* Social Media */}
            <div>
              <h4 className="font-semibold mb-4">Follow Us</h4>
              <div className="space-y-3">
                {socialLinks.facebookActive && socialLinks.facebook && (
                  <a 
                    href={socialLinks.facebook}
                    className="flex items-center gap-2 text-sm text-gray-300 hover:text-white transition-colors"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Facebook className="h-4 w-4" />
                    Facebook
                  </a>
                )}
                {socialLinks.twitterActive && socialLinks.twitter && (
                  <a 
                    href={socialLinks.twitter}
                    className="flex items-center gap-2 text-sm text-gray-300 hover:text-white transition-colors"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Twitter className="h-4 w-4" />
                    Twitter
                  </a>
                )}
                {socialLinks.instagramActive && socialLinks.instagram && (
                  <a 
                    href={socialLinks.instagram}
                    className="flex items-center gap-2 text-sm text-gray-300 hover:text-white transition-colors"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Instagram className="h-4 w-4" />
                    Instagram
                  </a>
                )}
                {socialLinks.linkedinActive && socialLinks.linkedin && (
                  <a 
                    href={socialLinks.linkedin}
                    className="flex items-center gap-2 text-sm text-gray-300 hover:text-white transition-colors"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Linkedin className="h-4 w-4" />
                    LinkedIn
                  </a>
                )}
                {socialLinks.youtubeActive && socialLinks.youtube && (
                  <a 
                    href={socialLinks.youtube}
                    className="flex items-center gap-2 text-sm text-gray-300 hover:text-white transition-colors"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Youtube className="h-4 w-4" />
                    YouTube
                  </a>
                )}
              </div>
            </div>

            {/* Feedback Form */}
            <div>
              <h4 className="font-semibold mb-4">Share Your Feedback</h4>
              <p className="text-sm text-gray-300 mb-4">
                Help us improve by sharing your experience
              </p>
              <FeedbackForm />
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="border-t border-gray-800 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-sm text-gray-300">
              {legal.copyright || '© 2026 Eliquick Technologies. All rights reserved.'}
            </p>
            <div className="flex gap-6 text-sm">
              {legal.privacy_policy?.active && (
                <Link 
                  href={legal.privacy_policy.url} 
                  className="text-gray-300 hover:text-white transition-colors"
                >
                  {legal.privacy_policy.title || 'Privacy Policy'}
                </Link>
              )}
              {legal.terms_of_service?.active && (
                <Link 
                  href={legal.terms_of_service.url} 
                  className="text-gray-300 hover:text-white transition-colors"
                >
                  {legal.terms_of_service.title || 'Terms of Service'}
                </Link>
              )}
              {legal.cookie_policy?.active && (
                <Link 
                  href={legal.cookie_policy.url} 
                  className="text-gray-300 hover:text-white transition-colors"
                >
                  {legal.cookie_policy.title || 'Cookie Policy'}
                </Link>
              )}
              <Link 
                href="/gdpr" 
                className="text-gray-300 hover:text-white transition-colors"
              >
                GDPR
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
