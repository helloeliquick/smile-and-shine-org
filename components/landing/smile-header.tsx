'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { useState, useEffect } from 'react'
import { Menu, X, ChevronDown, Facebook, Instagram, Linkedin, Youtube, Phone, Mail } from 'lucide-react'
import { createClient } from '@supabase/supabase-js'

export function SmileHeader() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null)
  const [headerContent, setHeaderContent] = useState<any>(null)
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    const fetchHeaderContent = async () => {
      try {
        const supabase = createClient(
          process.env.NEXT_PUBLIC_SUPABASE_URL!,
          process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
        )
        const { data } = await supabase
          .from('landing_page_settings')
          .select('content')
          .eq('section', 'header')
          .single()

        if (data?.content) {
          setHeaderContent(data.content)
          console.log('Header content loaded:', data.content)
          console.log('Logo image URL:', data.content?.logo?.image_url)
        }
      } catch (error) {
        console.error('Error fetching header content:', error)
      }
    }

    fetchHeaderContent()
  }, [refreshKey])

  // Auto-refresh every 5 seconds to pick up new uploads
  useEffect(() => {
    const interval = setInterval(() => {
      setRefreshKey(prev => prev + 1)
    }, 5000)
    return () => clearInterval(interval)
  }, [])

  const navItems = [
    { label: 'Home', href: '#home' },
    {
      label: 'About Us',
      dropdown: [
        { label: 'Who We Are', href: '#who-we-are' },
        { label: 'Mission and Vision', href: '#mission-vision' },
        { label: 'Our Values', href: '#values' },
        { label: 'Our Leadership', href: '#leadership' },
        { label: 'Our Approach', href: '#approach' },
        { label: 'Our Partners', href: '/partners' },
      ],
    },
    {
      label: 'Our Work',
      dropdown: [
        { label: 'Budget Advocacy', href: '#budget-advocacy' },
        { label: 'Environmental Conservation', href: '#environment' },
        { label: 'Sexual and Reproductive Health', href: '#srhr' },
        { label: 'Governance and Leadership', href: '#governance' },
        { label: 'Youth and Women Empowerment', href: '#youth-women' },
        { label: 'Education', href: '#education' },
        { label: 'Menstrual Health', href: '#menstrual-health' },
        { label: 'Nutrition', href: '#nutrition' },
        { label: 'Child Protection', href: '#child-protection' },
      ],
    },
    { label: 'Our Impact', href: '#impact' },
    {
      label: 'Media',
      dropdown: [
        { label: 'Photo Gallery', href: '#gallery' },
        { label: 'Videos', href: '#videos' },
        { label: 'News and Updates', href: '#news' },
        { label: 'Events', href: '#events' },
        { label: 'Stories from the Community', href: '#stories' },
      ],
    },
    {
      label: 'Resources',
      dropdown: [
        { label: 'Publications', href: '#publications' },
        { label: 'Annual Reports', href: '#annual-reports' },
        { label: 'Policy Documents', href: '#policies' },
        { label: 'Research and Reports', href: '#research' },
        { label: 'Educational Materials', href: '#education-materials' },
      ],
    },
    {
      label: 'Get Involved',
      dropdown: [
        { label: 'Volunteer With Us', href: '#volunteer' },
        { label: 'Become a Member', href: '#membership' },
        { label: 'Partner With Us', href: '#partnership' },
        { label: 'Support Our Work', href: '#support' },
        { label: 'Donate', href: '#donate' },
      ],
    },
    { label: 'Contact', href: '#contact' },
  ]

  const handleNavClick = (href: string) => {
    setMobileMenuOpen(false)
    setActiveDropdown(null)
    if (href.startsWith('#')) {
      const element = document.querySelector(href)
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' })
      }
    }
  }

  return (
    <>
      {/* Top Bar - Contact Info & Social Media */}
      {headerContent?.top_bar?.show_top_bar !== false && (
        <div className="fixed top-0 left-0 right-0 bg-smile-purple text-white py-2 px-4 z-50">
          <div className="container mx-auto flex flex-col md:flex-row items-center justify-between text-sm">
            <div className="flex items-center space-x-4 mb-2 md:mb-0">
              {headerContent?.top_bar?.phone && (
                <a href={`tel:${headerContent.top_bar.phone}`} className="flex items-center hover:text-smile-yellow transition-colors">
                  <Phone className="w-4 h-4 mr-2" />
                  {headerContent.top_bar.phone}
                </a>
              )}
              {headerContent?.top_bar?.email && (
                <a href={`mailto:${headerContent.top_bar.email}`} className="flex items-center hover:text-smile-yellow transition-colors">
                  <Mail className="w-4 h-4 mr-2" />
                  {headerContent.top_bar.email}
                </a>
              )}
            </div>
            <div className="flex items-center space-x-4">
              <a href="#" className="hover:text-smile-yellow transition-colors" aria-label="Facebook">
                <Facebook className="w-4 h-4" />
              </a>
              <a href="#" className="hover:text-smile-yellow transition-colors" aria-label="Instagram">
                <Instagram className="w-4 h-4" />
              </a>
              <a href="#" className="hover:text-smile-yellow transition-colors" aria-label="LinkedIn">
                <Linkedin className="w-4 h-4" />
              </a>
              <a href="#" className="hover:text-smile-yellow transition-colors" aria-label="YouTube">
                <Youtube className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Main Header */}
      <header className={`fixed left-0 right-0 w-full z-50 transition-all duration-300 bg-white shadow-md ${headerContent?.top_bar?.show_top_bar !== false ? 'top-[44px]' : 'top-0'}`}>
        <div className="container mx-auto">
          <nav className="flex items-center justify-between h-20 pr-4">
            {/* Logo */}
            <div className="flex items-center pl-0">
              <Link href="/" className="flex items-center pl-0">
                {headerContent?.logo?.image_url && headerContent.logo.image_url.length > 0 ? (
                  <img
                    src={`${headerContent.logo.image_url}${headerContent.logo.image_url.includes('?') ? '&' : '?'}t=${Date.now()}`}
                    alt="Smile & Shine Foundation Logo"
                    className="h-16 w-auto max-w-[180px] object-contain"
                    key={headerContent.logo.image_url}
                    onError={(e) => {
                      console.error('Logo image failed to load:', headerContent.logo.image_url)
                      e.currentTarget.style.display = 'none'
                    }}
                    onLoad={() => {
                      console.log('Logo image loaded successfully:', headerContent.logo.image_url)
                    }}
                  />
                ) : (
                  <div className="h-16 w-32 flex items-center justify-center text-smile-charcoal/40 text-sm">
                    Logo
                  </div>
                )}
              </Link>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center space-x-6">
              {navItems.map((item) => (
                <div key={item.label} className="relative">
                  {item.dropdown ? (
                    <div
                      className="relative group"
                      onMouseEnter={() => setActiveDropdown(item.label)}
                      onMouseLeave={() => setActiveDropdown(null)}
                    >
                      <button className="flex items-center text-smile-charcoal hover:text-smile-purple transition-colors font-medium py-2">
                        {item.label}
                        <ChevronDown className="w-4 h-4 ml-1" />
                      </button>
                      {activeDropdown === item.label && (
                        <div className="absolute top-full left-0 mt-0 w-56 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-50">
                          {item.dropdown.map((subItem) => (
                            <Link
                              key={subItem.label}
                              href={subItem.href}
                              onClick={() => handleNavClick(subItem.href)}
                              className="block px-4 py-2 text-smile-charcoal hover:bg-smile-lavender hover:text-smile-purple transition-colors"
                            >
                              {subItem.label}
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : (
                    <Link
                      href={item.href}
                      onClick={() => handleNavClick(item.href)}
                      className="text-smile-charcoal hover:text-smile-purple transition-colors font-medium py-2"
                    >
                      {item.label}
                    </Link>
                  )}
                </div>
              ))}
            </div>

            {/* Right Actions - Desktop */}
            <div className="hidden md:flex items-center space-x-3">
              <Link href="/smile-login">
                <Button variant="outline" className="border-2 border-smile-purple bg-white text-smile-purple hover:bg-smile-lavender text-sm px-4">
                  Sign In
                </Button>
              </Link>
              <Link href="/donate">
                <Button className="bg-smile-green hover:bg-smile-purple text-white text-sm px-4">
                  Donate
                </Button>
              </Link>
            </div>

            {/* Hamburger Menu Button - Mobile */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-3 text-smile-charcoal hover:text-smile-purple hover:bg-smile-lavender rounded-lg transition-colors"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-7 h-7" /> : <Menu className="w-7 h-7" />}
            </button>
          </nav>
        </div>

        {/* Mobile Menu Dropdown */}
        {mobileMenuOpen && (
          <>
            {/* Backdrop */}
            <div 
              className="fixed inset-0 bg-black/50 z-40"
              onClick={() => setMobileMenuOpen(false)}
            />
            
            {/* Menu */}
            <div className="absolute top-20 left-0 right-0 bg-white border-t border-gray-200 shadow-xl z-50">
              <div className="container mx-auto px-4 py-6 space-y-2 max-h-[80vh] overflow-y-auto">
                {navItems.map((item) => (
                  <div key={item.label}>
                    {item.dropdown ? (
                      <div>
                        <button
                          onClick={() => setActiveDropdown(activeDropdown === item.label ? null : item.label)}
                          className="flex items-center justify-between w-full text-left text-smile-charcoal hover:text-smile-purple transition-colors py-3 font-medium text-lg"
                        >
                          {item.label}
                          <ChevronDown className={`w-5 h-5 transition-transform ${activeDropdown === item.label ? 'rotate-180' : ''}`} />
                        </button>
                        {activeDropdown === item.label && (
                          <div className="pl-4 space-y-1">
                            {item.dropdown.map((subItem) => (
                              <Link
                                key={subItem.label}
                                href={subItem.href}
                                onClick={() => {
                                  handleNavClick(subItem.href)
                                  setMobileMenuOpen(false)
                                }}
                                className="block py-3 text-smile-charcoal hover:text-smile-purple transition-colors text-base"
                              >
                                {subItem.label}
                              </Link>
                            ))}
                          </div>
                        )}
                      </div>
                    ) : (
                      <Link
                        href={item.href}
                        onClick={() => {
                          handleNavClick(item.href)
                          setMobileMenuOpen(false)
                        }}
                        className="block text-smile-charcoal hover:text-smile-purple transition-colors py-3 font-medium text-lg"
                      >
                        {item.label}
                      </Link>
                    )}
                  </div>
                ))}
                <div className="border-t border-gray-200 pt-6 mt-6 space-y-4">
                  <Link
                    href="/smile-login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block text-center text-smile-charcoal border-2 border-smile-purple hover:bg-smile-lavender transition-colors py-4 rounded-lg font-semibold text-lg"
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/donate"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block text-center bg-smile-green hover:bg-smile-purple text-white transition-colors py-4 rounded-lg font-semibold text-lg"
                  >
                    Donate
                  </Link>
                </div>
              </div>
            </div>
          </>
        )}
      </header>
    </>
  )
}
