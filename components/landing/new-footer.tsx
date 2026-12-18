'use client'

import Link from 'next/link'
import { Facebook, Twitter, Linkedin, Mail, Phone, MapPin, MessageCircle, Youtube, Instagram } from 'lucide-react'
import { useState, useEffect } from 'react'
import { createClient } from '@supabase/supabase-js'

interface SocialLinks {
  facebook?: { url: string; active: boolean; display_order: number }
  twitter?: { url: string; active: boolean; display_order: number }
  instagram?: { url: string; active: boolean; display_order: number }
  linkedin?: { url: string; active: boolean; display_order: number }
  youtube?: { url: string; active: boolean; display_order: number }
}

export function NewFooter() {
  const [socialLinks, setSocialLinks] = useState<SocialLinks>({})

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
  return (
    <footer className="bg-[#023047] text-white">
      <div className="container mx-auto px-4 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {/* Brand */}
          <div className="space-y-3">
            <div className="flex items-center space-x-3 mb-3">
              <div className="w-8 h-8 bg-[#219EBC] rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">E</span>
              </div>
              <h3 className="text-xl font-bold">Eliquick</h3>
            </div>
            <p className="text-[#8ECAE6]">
              The complete platform for connected learning
            </p>
            {/* Contact Info */}
            <div className="space-y-2 pt-3">
              <div className="flex items-center gap-2 text-[#8ECAE6]">
                <Phone className="h-4 w-4" />
                <a href="tel:+254743253763" className="hover:text-white transition-colors">
                  +254 743253763
                </a>
              </div>
              <div className="flex items-center gap-2 text-[#8ECAE6]">
                <Mail className="h-4 w-4" />
                <a href="mailto:info@eliquick.com" className="hover:text-white transition-colors">
                  info@eliquick.com
                </a>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href="https://wa.me/+254743253763"
                  className="flex items-center gap-2 text-[#FFB703] hover:text-[#FB8500] transition-colors"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MessageCircle className="h-5 w-5" />
                  <span className="text-sm">WhatsApp</span>
                </a>
              </div>
            </div>
          </div>

          {/* Product */}
          <div>
            <h4 className="text-lg font-semibold mb-3">Features</h4>
            <ul className="space-y-2">
              <li>
                <Link href="#features" className="text-[#8ECAE6] hover:text-white transition-colors">
                  Student Dashboard
                </Link>
              </li>
              <li>
                <Link href="#features" className="text-[#8ECAE6] hover:text-white transition-colors">
                  Teacher Tools
                </Link>
              </li>
              <li>
                <Link href="#features" className="text-[#8ECAE6] hover:text-white transition-colors">
                  Parent Access
                </Link>
              </li>
              <li>
                <Link href="#features" className="text-[#8ECAE6] hover:text-white transition-colors">
                  Analytics
                </Link>
              </li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <h4 className="text-lg font-semibold mb-3">Company</h4>
            <ul className="space-y-2">
              <li>
                <Link href="/about" className="text-[#8ECAE6] hover:text-white transition-colors">
                  About
                </Link>
              </li>
              <li>
                <Link href="/blog" className="text-[#8ECAE6] hover:text-white transition-colors">
                  Blog
                </Link>
              </li>
              <li>
                <Link href="/careers" className="text-[#8ECAE6] hover:text-white transition-colors">
                  Careers
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-[#8ECAE6] hover:text-white transition-colors">
                  Contact
                </Link>
              </li>
              <li>
                <Link href="/knowledge-base" className="text-[#8ECAE6] hover:text-white transition-colors">
                  Knowledge Base
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="text-lg font-semibold mb-3">Legal</h4>
            <ul className="space-y-2">
              <li>
                <Link href="/privacy-policy" className="text-[#8ECAE6] hover:text-white transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms-of-service" className="text-[#8ECAE6] hover:text-white transition-colors">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/cookie-policy" className="text-[#8ECAE6] hover:text-white transition-colors">
                  Cookie Policy
                </Link>
              </li>
              <li>
                <Link href="/gdpr" className="text-[#8ECAE6] hover:text-white transition-colors">
                  GDPR
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Row */}
        <div className="border-t border-[#219EBC] pt-6 mt-6">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div className="text-[#8ECAE6] mb-4 md:mb-0">
              © 2026 Eliquick Technologies. All rights reserved.
            </div>

            {/* Social Icons */}
            <div className="flex space-x-4">
              {socialLinks.facebook?.active && socialLinks.facebook.url && (
                <a
                  href={socialLinks.facebook.url}
                  className="text-[#8ECAE6] hover:text-[#219EBC] transition-colors"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                >
                  <Facebook className="w-5 h-5" />
                </a>
              )}
              {socialLinks.twitter?.active && socialLinks.twitter.url && (
                <a
                  href={socialLinks.twitter.url}
                  className="text-[#8ECAE6] hover:text-white transition-colors"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Twitter"
                >
                  <Twitter className="w-5 h-5" />
                </a>
              )}
              {socialLinks.instagram?.active && socialLinks.instagram.url && (
                <a
                  href={socialLinks.instagram.url}
                  className="text-[#8ECAE6] hover:text-[#FB8500] transition-colors"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                >
                  <Instagram className="w-5 h-5" />
                </a>
              )}
              {socialLinks.youtube?.active && socialLinks.youtube.url && (
                <a
                  href={socialLinks.youtube.url}
                  className="text-[#8CAE6] hover:text-[#FB8500] transition-colors"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="YouTube"
                >
                  <Youtube className="w-5 h-5" />
                </a>
              )}
              {socialLinks.linkedin?.active && socialLinks.linkedin.url && (
                <a
                  href={socialLinks.linkedin.url}
                  className="text-[#8ECAE6] hover:text-[#219EBC] transition-colors"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn"
                >
                  <Linkedin className="w-5 h-5" />
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
