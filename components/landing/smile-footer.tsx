'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Facebook, Instagram, Linkedin, Youtube, ArrowUp, Twitter, Mail } from 'lucide-react'
import { createClient } from '@supabase/supabase-js'

export function SmileFooter() {
  const currentYear = new Date().getFullYear()
  const [socialLinks, setSocialLinks] = useState<any>({})
  const [footerContent, setFooterContent] = useState<any>(null)

  useEffect(() => {
    const fetchContent = async () => {
      try {
        const supabase = createClient(
          process.env.NEXT_PUBLIC_SUPABASE_URL!,
          process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
        )
        const { data: social } = await supabase
          .from('social_media_links')
          .select('*')
          .eq('is_active', true)
          .order('display_order')

        const { data: footer } = await supabase
          .from('landing_page_settings')
          .select('content')
          .eq('section', 'footer')
          .single()

        if (social) {
          const linksMap: any = {}
          social.forEach((link: any) => {
            linksMap[link.platform] = link.url
          })
          setSocialLinks(linksMap)
        }

        if (footer?.content) {
          setFooterContent(footer.content)
        }
      } catch (error) {
        console.error('Error fetching footer content:', error)
      }
    }
    fetchContent()
  }, [])

  const displayContent = footerContent || {
    brand: {
      name: 'SMILE & SHINE',
      subtitle: 'Foundation',
      tagline: 'Empowering Communities. Advancing Dignity. Building a Brighter Future.',
      description: 'Smile & Shine Foundation is a nonprofit organization working to empower marginalized communities in West Pokot County, Kenya.',
    }
  }

  return (
    <footer className="bg-smile-purple text-white">
      <div className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-6">
          <div className="lg:col-span-1">
            <div className="mb-6">
              <span className="block font-bold text-2xl mb-2">
                <span className="text-white">{displayContent.brand.name}</span>
                <span className="text-smile-yellow"> & </span>
                <span className="text-smile-green">SHINE</span>
              </span>
              <span className="block text-white/80 text-sm">{displayContent.brand.subtitle}</span>
            </div>
            <p className="text-white/70 text-sm mb-6 leading-relaxed">{displayContent.brand.tagline}</p>
            <p className="text-white/60 text-xs mb-6 leading-relaxed">{displayContent.brand.description}</p>
          </div>

          {/* Column 2: About */}
          <div>
            <h4 className="font-bold text-lg mb-4 text-smile-yellow">About</h4>
            <ul className="space-y-2">
              <li><Link href="#who-we-are" className="text-white/70 hover:text-white hover:underline transition-colors text-sm">Who We Are</Link></li>
              <li><Link href="#mission-vision" className="text-white/70 hover:text-white hover:underline transition-colors text-sm">Mission and Vision</Link></li>
              <li><Link href="#values" className="text-white/70 hover:text-white hover:underline transition-colors text-sm">Our Values</Link></li>
              <li><Link href="/team" className="text-white/70 hover:text-white hover:underline transition-colors text-sm">Meet Our Team</Link></li>
              <li><Link href="#partners" className="text-white/70 hover:text-white hover:underline transition-colors text-sm">Our Partners</Link></li>
              <li><Link href="#impact" className="text-white/70 hover:text-white hover:underline transition-colors text-sm">Our Impact</Link></li>
            </ul>
          </div>

          {/* Column 3: Our Work */}
          <div>
            <h4 className="font-bold text-lg mb-4 text-smile-yellow">Our Work</h4>
            <ul className="space-y-2">
              <li><Link href="#budget-advocacy" className="text-white/70 hover:text-white hover:underline transition-colors text-sm">Budget Advocacy</Link></li>
              <li><Link href="#environment" className="text-white/70 hover:text-white hover:underline transition-colors text-sm">Environmental Conservation</Link></li>
              <li><Link href="#srhr" className="text-white/70 hover:text-white hover:underline transition-colors text-sm">SRHR</Link></li>
              <li><Link href="#governance" className="text-white/70 hover:text-white hover:underline transition-colors text-sm">Governance and Leadership</Link></li>
              <li><Link href="#youth-women" className="text-white/70 hover:text-white hover:underline transition-colors text-sm">Youth and Women Empowerment</Link></li>
              <li><Link href="#education" className="text-white/70 hover:text-white hover:underline transition-colors text-sm">Education</Link></li>
              <li><Link href="#menstrual-health" className="text-white/70 hover:text-white hover:underline transition-colors text-sm">Menstrual Health</Link></li>
              <li><Link href="#nutrition" className="text-white/70 hover:text-white hover:underline transition-colors text-sm">Nutrition</Link></li>
              <li><Link href="#child-protection" className="text-white/70 hover:text-white hover:underline transition-colors text-sm">Child Protection</Link></li>
            </ul>
          </div>

          {/* Column 4: Get Involved */}
          <div>
            <h4 className="font-bold text-lg mb-4 text-smile-yellow">Get Involved</h4>
            <ul className="space-y-2">
              <li><Link href="/volunteer" className="text-white/70 hover:text-white hover:underline transition-colors text-sm">Volunteer</Link></li>
              <li><Link href="/member" className="text-white/70 hover:text-white hover:underline transition-colors text-sm">Membership</Link></li>
              <li><Link href="/donate" className="text-white/70 hover:text-white hover:underline transition-colors text-sm">Donate</Link></li>
              <li><Link href="/partner" className="text-white/70 hover:text-white hover:underline transition-colors text-sm">Partnerships</Link></li>
              <li><Link href="/events" className="text-white/70 hover:text-white hover:underline transition-colors text-sm">Events</Link></li>
              <li><Link href="/contact" className="text-white/70 hover:text-white hover:underline transition-colors text-sm">Contact Us</Link></li>
            </ul>
          </div>

          {/* Column 5: Resources and Policies */}
          <div>
            <h4 className="font-bold text-lg mb-4 text-smile-yellow">Resources & Policies</h4>
            <ul className="space-y-2">
              <li><Link href="#annual-reports" className="text-white/70 hover:text-white hover:underline transition-colors text-sm">Annual Reports</Link></li>
              <li><Link href="#publications" className="text-white/70 hover:text-white hover:underline transition-colors text-sm">Publications</Link></li>
              <li><Link href="#news" className="text-white/70 hover:text-white hover:underline transition-colors text-sm">News and Updates</Link></li>
              <li><Link href="/privacy-policy" className="text-white/70 hover:text-white hover:underline transition-colors text-sm">Privacy Policy</Link></li>
              <li><Link href="/terms-of-service" className="text-white/70 hover:text-white hover:underline transition-colors text-sm">Terms and Conditions</Link></li>
              <li><Link href="/cookie-policy" className="text-white/70 hover:text-white hover:underline transition-colors text-sm">Cookie Policy</Link></li>
              <li><Link href="/safeguarding-policy" className="text-white/70 hover:text-white hover:underline transition-colors text-sm">Safeguarding Policy</Link></li>
              <li><Link href="/child-protection-policy" className="text-white/70 hover:text-white hover:underline transition-colors text-sm">Child Protection Policy</Link></li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Footer */}
      <div className="container mx-auto px-4 py-6">
        {/* Social Media Icons - Above The Line */}
        <div className="flex gap-4 mb-4 justify-center md:justify-start">
          {socialLinks.facebook ? (
            <a href={socialLinks.facebook} target="_blank" rel="noopener noreferrer" className="w-8 h-8 bg-[#1877F2] rounded-full flex items-center justify-center hover:opacity-80 transition-opacity" aria-label="Facebook">
              <Facebook className="w-5 h-5 text-white" />
            </a>
          ) : (
            <div className="w-8 h-8 bg-[#1877F2]/50 rounded-full flex items-center justify-center opacity-50" title="Facebook - Add via Super Admin">
              <Facebook className="w-5 h-5 text-white" />
            </div>
          )}
          {socialLinks.twitter ? (
            <a href={socialLinks.twitter} target="_blank" rel="noopener noreferrer" className="w-8 h-8 bg-black rounded-full flex items-center justify-center hover:opacity-80 transition-opacity" aria-label="X (Twitter)">
              <Twitter className="w-5 h-5 text-white" />
            </a>
          ) : (
            <div className="w-8 h-8 bg-black/50 rounded-full flex items-center justify-center opacity-50" title="X (Twitter) - Add via Super Admin">
              <Twitter className="w-5 h-5 text-white" />
            </div>
          )}
          {socialLinks.instagram ? (
            <a href={socialLinks.instagram} target="_blank" rel="noopener noreferrer" className="w-8 h-8 bg-gradient-to-br from-[#833AB4] via-[#FD1D1D] to-[#F77737] rounded-full flex items-center justify-center hover:opacity-80 transition-opacity" aria-label="Instagram">
              <Instagram className="w-5 h-5 text-white" />
            </a>
          ) : (
            <div className="w-8 h-8 bg-gradient-to-br from-[#833AB4] via-[#FD1D1D] to-[#F77737]/50 rounded-full flex items-center justify-center opacity-50" title="Instagram - Add via Super Admin">
              <Instagram className="w-5 h-5 text-white" />
            </div>
          )}
          {socialLinks.linkedin ? (
            <a href={socialLinks.linkedin} target="_blank" rel="noopener noreferrer" className="w-8 h-8 bg-[#0A66C2] rounded-full flex items-center justify-center hover:opacity-80 transition-opacity" aria-label="LinkedIn">
              <Linkedin className="w-5 h-5 text-white" />
            </a>
          ) : (
            <div className="w-8 h-8 bg-[#0A66C2]/50 rounded-full flex items-center justify-center opacity-50" title="LinkedIn - Add via Super Admin">
              <Linkedin className="w-5 h-5 text-white" />
            </div>
          )}
          {socialLinks.youtube ? (
            <a href={socialLinks.youtube} target="_blank" rel="noopener noreferrer" className="w-8 h-8 bg-[#FF0000] rounded-full flex items-center justify-center hover:opacity-80 transition-opacity" aria-label="YouTube">
              <Youtube className="w-5 h-5 text-white" />
            </a>
          ) : (
            <div className="w-8 h-8 bg-[#FF0000]/50 rounded-full flex items-center justify-center opacity-50" title="YouTube - Add via Super Admin">
              <Youtube className="w-5 h-5 text-white" />
            </div>
          )}
        </div>
      </div>

      {/* Bottom Footer */}
      <div className="border-t border-white/20">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            {/* Copyright */}
            <div className="text-white/60 text-sm">
              © {currentYear} Smile & Shine Foundation. All Rights Reserved.
            </div>

            {/* Links */}
            <div className="flex items-center space-x-6 text-sm">
              <Link href="/privacy-policy" className="text-white/60 hover:text-white transition-colors">
                Privacy Policy
              </Link>
              <Link href="/terms-of-service" className="text-white/60 hover:text-white transition-colors">
                Terms of Service
              </Link>
              <Link href="/cookie-preferences" className="text-white/60 hover:text-white transition-colors">
                Cookie Preferences
              </Link>
            </div>

            {/* Back to Top */}
            <button
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="flex items-center space-x-2 text-white/60 hover:text-white transition-colors text-sm"
            >
              <span>Back to Top</span>
              <ArrowUp className="w-4 h-4" />
            </button>
          </div>

          {/* Signature */}
          <div className="mt-4 text-center">
            <p className="text-white/40 text-xs italic">
              Empowering Communities. Advancing Dignity. Building a Brighter Future.
            </p>
          </div>
        </div>
      </div>
    </footer>
  )
}
