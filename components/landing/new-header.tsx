'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { useState, useEffect } from 'react'
import { AboutModal } from './about-modal'
import { ContactModal } from './contact-modal'
import { ReferralModal } from './referral-modal'
import { InquiryModal } from './inquiry-modal'
import { createClient } from '@supabase/supabase-js'
import { Menu, X, Facebook, Twitter, Instagram, Youtube, Linkedin, Phone, Mail, ArrowRight } from 'lucide-react'

interface LogoImage {
  id: string
  section: string
  position: number
  title: string
  description: string | null
  image_url: string | null
  image_alt: string | null
  is_active: boolean
}

interface SocialLinks {
  facebook?: { url: string; active: boolean; display_order: number }
  twitter?: { url: string; active: boolean; display_order: number }
  instagram?: { url: string; active: boolean; display_order: number }
  linkedin?: { url: string; active: boolean; display_order: number }
  youtube?: { url: string; active: boolean; display_order: number }
}

export function NewHeader() {
  const [showAboutModal, setShowAboutModal] = useState(false)
  const [showContactModal, setShowContactModal] = useState(false)
  const [showReferralModal, setShowReferralModal] = useState(false)
  const [showInquiryModal, setShowInquiryModal] = useState(false)
  const [referralCode, setReferralCode] = useState('')
  const [userId, setUserId] = useState<string | null>(null)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [socialLinks, setSocialLinks] = useState<SocialLinks>({})

  // Check for referral code in URL
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search)
    const refCode = urlParams.get('ref')
    if (refCode) {
      setReferralCode(refCode.toUpperCase())
      setShowInquiryModal(true)
    }
  }, [])

  // Check for authenticated user
  useEffect(() => {
    const checkUser = async () => {
      try {
        const supabase = createClient(
          process.env.NEXT_PUBLIC_SUPABASE_URL!,
          process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
        )
        const { data: { user } } = await supabase.auth.getUser()
        if (user) {
          setUserId(user.id)
        }
      } catch (error) {
        console.error('Error checking user:', error)
      }
    }
    checkUser()
  }, [])

  // Fetch social media links from database
  useEffect(() => {
    const fetchSocialLinks = async () => {
      try {
        const supabase = createClient(
          process.env.NEXT_PUBLIC_SUPABASE_URL!,
          process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
        )
        const { data } = await supabase
          .from('footer_settings')
          .select('content')
          .eq('section', 'social')
          .eq('is_active', true)
          .single()

        if (data?.content) {
          setSocialLinks(data.content)
        }
      } catch (error) {
        console.error('Error fetching social links:', error)
        // Fallback to empty object if fetch fails
        setSocialLinks({})
      }
    }
    fetchSocialLinks()
  }, [])

  const handleNavClick = (section: string) => {
    setMobileMenuOpen(false)
    switch (section) {
      case 'about':
        setShowAboutModal(true)
        break
      case 'features':
        const featuresSection = document.getElementById('features')
        if (featuresSection) {
          featuresSection.scrollIntoView({ behavior: 'smooth' })
        }
        break
      case 'contact':
        setShowContactModal(true)
        break
      default:
        break
    }
  }

  return (
    <>
      {/* Top Bar - Contact Info & Social Media */}
      <div className="fixed top-0 left-0 right-0 bg-[#023047] text-white py-2 px-4 z-50">
        <div className="container mx-auto flex flex-col md:flex-row items-center justify-between text-sm">
          <div className="flex items-center space-x-4 mb-2 md:mb-0">
            <a href="tel:+254726299422" className="flex items-center hover:text-[#8ECAE6] transition-colors">
              <Phone className="w-4 h-4 mr-2" />
              +254 726 299 422
            </a>
            <a href="mailto:info@eliquick.com" className="flex items-center hover:text-[#8ECAE6] transition-colors">
              <Mail className="w-4 h-4 mr-2" />
              info@eliquick.com
            </a>
          </div>
          <div className="flex items-center space-x-4">
            {socialLinks.facebook?.active && socialLinks.facebook.url && (
              <a
                href={socialLinks.facebook.url}
                className="hover:text-[#8ECAE6] transition-colors"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
              >
                <Facebook className="w-4 h-4" />
              </a>
            )}
            {socialLinks.twitter?.active && socialLinks.twitter.url && (
              <a
                href={socialLinks.twitter.url}
                className="hover:text-[#8ECAE6] transition-colors"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Twitter"
              >
                <Twitter className="w-4 h-4" />
              </a>
            )}
            {socialLinks.instagram?.active && socialLinks.instagram.url && (
              <a
                href={socialLinks.instagram.url}
                className="hover:text-[#8ECAE6] transition-colors"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
              >
                <Instagram className="w-4 h-4" />
              </a>
            )}
            {socialLinks.youtube?.active && socialLinks.youtube.url && (
              <a
                href={socialLinks.youtube.url}
                className="hover:text-[#8ECAE6] transition-colors"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube"
              >
                <Youtube className="w-4 h-4" />
              </a>
            )}
            {socialLinks.linkedin?.active && socialLinks.linkedin.url && (
              <a
                href={socialLinks.linkedin.url}
                className="hover:text-[#8ECAE6] transition-colors"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
              >
                <Linkedin className="w-4 h-4" />
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Main Header */}
      <header className="fixed top-[40px] left-0 right-0 w-full z-40 transition-all duration-300 bg-white shadow-md">
        <div className="container mx-auto px-4">
          <nav className="flex items-center justify-between h-20">
            {/* Logo */}
            <div className="flex items-center">
              <Link href="/" className="flex items-center">
                <img
                  src="/images/eliquick new logo (2).png"
                  alt="Eliquick Logo"
                  className="h-20 w-auto max-w-[250px] object-contain"
                />
                <div className="ml-4">
                  <span className="block font-bold text-2xl">
                    <span className="text-[#023047]">ELI</span><span className="text-[#219EBC]">QUICK</span>
                  </span>
                  <span className="block text-gray-500 text-sm">The Quick Elimu Access</span>
                </div>
              </Link>
            </div>

            {/* Desktop Navigation - Visible */}
            <div className="hidden lg:flex items-center space-x-8">
              <Link 
                href="#home" 
                className="text-[#023047] hover:text-gray-600 transition-colors font-medium border-b-2 border-[#023047] pb-1"
              >
                Home
              </Link>
              <button
                onClick={() => handleNavClick('about')}
                className="text-[#023047] hover:text-gray-600 transition-colors font-medium"
              >
                About Us
              </button>
              <button
                onClick={() => handleNavClick('features')}
                className="text-[#023047] hover:text-gray-600 transition-colors font-medium"
              >
                Features
              </button>
              <Link 
                href="#pricing" 
                className="text-[#023047] hover:text-gray-600 transition-colors font-medium"
              >
                Pricing
              </Link>
              <Link 
                href="/blog" 
                className="text-[#023047] hover:text-gray-600 transition-colors font-medium"
              >
                Blog
              </Link>
              <Link 
                href="/events" 
                className="text-[#023047] hover:text-gray-600 transition-colors font-medium"
              >
                Events
              </Link>
              <button
                onClick={() => handleNavClick('contact')}
                className="text-[#023047] hover:text-gray-600 transition-colors font-medium"
              >
                Contact
              </button>
            </div>

            {/* Right Actions - Desktop & Tablet */}
            <div className="hidden md:flex items-center space-x-2 lg:space-x-4">
              <Link href="/login">
                <Button variant="outline" className="border-2 border-[#023047] bg-white text-[#023047] hover:bg-gray-100 text-sm lg:text-base px-3 lg:px-4">
                  Sign In
                </Button>
              </Link>
              <Button 
                className="bg-[#FB8500] hover:bg-[#FFB703] text-white text-sm lg:text-base px-3 lg:px-4"
                onClick={() => setShowInquiryModal(true)}
              >
                <span className="hidden lg:inline">Get Started</span>
                <span className="lg:hidden">Start</span>
              </Button>
            </div>

            {/* Hamburger Menu Button - Mobile Only */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 text-eliquick-navy hover:text-eliquick-blue transition-colors"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </nav>
        </div>

        {/* Mobile Menu Dropdown */}
        {mobileMenuOpen && (
          <div className="absolute top-20 left-0 right-0 bg-white border-t border-gray-300 shadow-lg">
            <div className="container mx-auto px-4 py-4 space-y-3">
              <Link 
                href="/" 
                className="block text-[#023047] hover:text-[#219EBC] transition-colors py-2 font-medium"
                onClick={() => setMobileMenuOpen(false)}
              >
                Home
              </Link>
              <button
                onClick={() => {
                  handleNavClick('about')
                  setMobileMenuOpen(false)
                }}
                className="block w-full text-left text-[#023047] hover:text-[#219EBC] transition-colors py-2 font-medium"
              >
                About Us
              </button>
              <button
                onClick={() => {
                  handleNavClick('features')
                  setMobileMenuOpen(false)
                }}
                className="block w-full text-left text-[#023047] hover:text-[#219EBC] transition-colors py-2 font-medium"
              >
                Features
              </button>
              <Link 
                href="#pricing" 
                className="block text-[#023047] hover:text-[#219EBC] transition-colors py-2 font-medium"
                onClick={() => setMobileMenuOpen(false)}
              >
                Pricing
              </Link>
              <Link 
                href="/blog" 
                className="block text-[#023047] hover:text-[#219EBC] transition-colors py-2 font-medium"
                onClick={() => setMobileMenuOpen(false)}
              >
                Blog
              </Link>
              <Link 
                href="/events" 
                className="block text-[#023047] hover:text-[#219EBC] transition-colors py-2 font-medium"
                onClick={() => setMobileMenuOpen(false)}
              >
                Events
              </Link>
              <button
                onClick={() => {
                  handleNavClick('contact')
                  setMobileMenuOpen(false)
                }}
                className="block w-full text-left text-[#023047] hover:text-[#219EBC] transition-colors py-2 font-medium"
              >
                Contact
              </button>
              <div className="border-t border-gray-300 pt-3 mt-3 space-y-3">
                <Link 
                  href="/login"
                  className="block text-center text-[#023047] border border-[#219EBC] hover:bg-[#8ECAE6]/30 transition-colors py-2 rounded"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Sign In
                </Link>
                <Button 
                  className="w-full bg-[#FB8500] hover:bg-[#FFB703] text-white flex items-center justify-center gap-2"
                  onClick={() => {
                    setMobileMenuOpen(false)
                    setShowInquiryModal(true)
                  }}
                >
                  Get Started
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Modals */}
      <AboutModal isOpen={showAboutModal} onClose={() => setShowAboutModal(false)} />
      <ContactModal isOpen={showContactModal} onClose={() => setShowContactModal(false)} />
      <ReferralModal isOpen={showReferralModal} onClose={() => setShowReferralModal(false)} userId={userId || undefined} />
      <InquiryModal isOpen={showInquiryModal} onClose={() => setShowInquiryModal(false)} referralCode={referralCode} />
    </>
  )
}
