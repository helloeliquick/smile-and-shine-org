'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Sparkles, Video, Play, Headphones, ClipboardCheck, X, Crown, Users, CheckCircle, Lock, Gift, Calendar, Clock, BookOpen, GraduationCap, ChevronLeft, ChevronRight, ArrowRight, ArrowUpRight, Trophy } from 'lucide-react'
import { InquiryModal } from './inquiry-modal'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'

interface LandingPageSettings {
  heroTitle?: string
  heroSubtitle?: string
  heroDescription?: string
  primaryButtonText?: string
  secondaryButtonText?: string
  youtubeDemoUrl?: string
  featuresTitle?: string
  featuresSubtitle?: string
  contactEmail?: string
  contactPhone?: string
  contactAddress?: string
  facebookUrl?: string
  twitterUrl?: string
  linkedinUrl?: string
  instagramUrl?: string
  youtubeUrl?: string
  showTestimonials?: boolean
  showPricing?: boolean
  showDemoSection?: boolean
  enableDarkMode?: boolean
  metaTitle?: string
  metaDescription?: string
  metaKeywords?: string
}

interface HeroImage {
  id: string
  section: string
  position: number
  title: string
  description: string | null
  image_url: string | null
  image_alt: string | null
  is_active: boolean
}

export function NewHero() {
  const router = useRouter()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isFeatureModalOpen, setIsFeatureModalOpen] = useState(false)
  const [heroImage, setHeroImage] = useState<HeroImage | null>(null)
  const [settings, setSettings] = useState<LandingPageSettings>({})
  const [referralCode, setReferralCode] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [currentSlide, setCurrentSlide] = useState(0)

  // Carousel images - using uploaded images
  const carouselImages = [
    {
      url: '/images/teacher in class.jfif',
      alt: 'Teacher in class'
    },
    {
      url: '/images/students in class.jfif',
      alt: 'Students in class'
    },
    {
      url: '/images/college student.jfif',
      alt: 'College student'
    },
    {
      url: '/images/Eliquick Teacher Dashboard at Work.png',
      alt: 'Eliquick Teacher Dashboard at Work'
    }
  ]

  // Auto-advance carousel
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % carouselImages.length)
    }, 5000)
    return () => clearInterval(interval)
  }, [])

  // Check for referral code in URL
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search)
    const refCode = urlParams.get('ref')
    if (refCode) {
      setReferralCode(refCode.toUpperCase())
      setIsModalOpen(true)
    }
  }, [])

  // Fetch hero image - disabled periodic fetch to prevent Server Components render error
  useEffect(() => {
    const fetchHeroImage = async () => {
      try {
        const response = await fetch('/api/landing-page-images?section=hero')
        if (response.ok) {
          const data = await response.json()
          const hero = data.find((img: HeroImage) => img.section === 'hero' && img.is_active)
          if (hero) {
            setHeroImage(hero)
          }
        }
      } catch (error) {
        console.error('Error fetching hero image:', error)
      }
    }

    fetchHeroImage()
    
    // Disabled periodic fetch to prevent Server Components render error
    // const interval = setInterval(fetchHeroImage, 5000)
    // return () => clearInterval(interval)
  }, [])

  // Fetch landing page settings
  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await fetch('/api/landing-page-settings')
        if (response.ok) {
          const data = await response.json()
          setSettings(data)
        }
      } catch (error) {
        console.error('Error fetching settings:', error)
      }
    }

    // Show default text immediately, then fetch settings in background
    setIsLoading(false)
    fetchSettings()
    
    // Listen for settings updates
    const handleSettingsUpdate = () => {
      fetchSettings()
    }

    window.addEventListener('landing-page-settings-updated', handleSettingsUpdate)
    
    return () => {
      window.removeEventListener('landing-page-settings-updated', handleSettingsUpdate)
    }
  }, [])

  const goToSlide = (index: number) => {
    setCurrentSlide(index)
  }

  const goToPrevious = () => {
    setCurrentSlide((prev) => (prev === 0 ? carouselImages.length - 1 : prev - 1))
  }

  const goToNext = () => {
    setCurrentSlide((prev) => (prev + 1) % carouselImages.length)
  }

  return (
    <section className="relative h-screen min-h-[700px] mt-[120px] overflow-hidden">
      {/* Full-width Background Image Carousel */}
      <div className="absolute inset-0">
        {carouselImages.map((image, index) => (
          <div
            key={index}
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
              index === currentSlide ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <img
              src={image.url}
              alt={image.alt}
              loading="lazy"
              className="w-full h-full object-cover"
            />
            {/* Dark gradient overlay for text readability */}
            <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/50 to-black/30"></div>
          </div>
        ))}
      </div>

      {/* Carousel Controls */}
      <button
        onClick={goToPrevious}
        className="absolute left-8 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/30 text-white p-4 rounded-full transition-all z-20 backdrop-blur-sm"
        aria-label="Previous slide"
      >
        <ChevronLeft className="w-8 h-8" />
      </button>
      <button
        onClick={goToNext}
        className="absolute right-8 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/30 text-white p-4 rounded-full transition-all z-20 backdrop-blur-sm"
        aria-label="Next slide"
      >
        <ChevronRight className="w-8 h-8" />
      </button>

      {/* Carousel Indicators and Action Buttons */}
      <div className="absolute bottom-8 left-0 right-0 flex items-center justify-center gap-8 z-20 px-4">
        {/* Open Class Button - Left */}
        <div className="relative group">
          <div className="absolute -inset-6 rounded-full border-2 border-[#FFD700]/30 animate-spin [animation-duration:3s]"></div>
          <div className="absolute -inset-10 rounded-full border-2 border-[#FFD700]/20 animate-spin [animation-duration:5s]"></div>
          <div className="absolute -inset-14 rounded-full border-2 border-[#FFD700]/10 animate-spin [animation-duration:7s]"></div>

          <a
            href="/open-classes"
            className="relative bg-[#FFD700] hover:bg-[#FFC000] text-black px-6 py-4 text-base font-extrabold flex items-center gap-2 transition-all duration-300 hover:shadow-2xl hover:translate-y-1 rounded-full inline-flex z-10"
          >
            <BookOpen className="w-5 h-5 group-hover:hidden" />
            <Play className="w-5 h-5 hidden group-hover:block" />
            <span className="group-hover:hidden">Open Class</span>
            <span className="hidden group-hover:block">Start Now</span>
          </a>
        </div>

        {/* Carousel Indicators - Center */}
        <div className="flex space-x-3">
          {carouselImages.map((_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              className={`w-3 h-3 rounded-full transition-all ${
                index === currentSlide
                  ? 'bg-white w-8'
                  : 'bg-white/50 hover:bg-white/70'
              }`}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>

        {/* GamiSpark Button - Right */}
        <div className="relative group">
          <div className="absolute -inset-6 rounded-full border-2 border-[#8B5CF6]/30 animate-spin [animation-duration:3s]"></div>
          <div className="absolute -inset-10 rounded-full border-2 border-[#8B5CF6]/20 animate-spin [animation-duration:5s]"></div>
          <div className="absolute -inset-14 rounded-full border-2 border-[#8B5CF6]/10 animate-spin [animation-duration:7s]"></div>

          <a
            href="/gamispark/join"
            className="relative bg-[#8B5CF6] hover:bg-[#7C3AED] text-white px-6 py-4 text-base font-extrabold flex items-center gap-2 transition-all duration-300 hover:shadow-2xl hover:translate-y-1 rounded-full inline-flex z-10"
          >
            <Trophy className="w-5 h-5 group-hover:hidden" />
            <Play className="w-5 h-5 hidden group-hover:block" />
            <span className="group-hover:hidden">GamiSpark</span>
            <span className="hidden group-hover:block">Start Quiz</span>
          </a>
        </div>
      </div>

      {/* Content Overlay - Raised Up */}
      <div className="relative z-10 h-full flex items-start pt-20">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl">
            {isLoading ? (
              <div className="space-y-4">
                <div className="h-12 bg-white/20 rounded animate-pulse"></div>
                <div className="h-6 bg-white/20 rounded animate-pulse w-3/4"></div>
                <div className="h-6 bg-white/20 rounded animate-pulse w-1/2"></div>
              </div>
            ) : (
              <>
                {/* Large Raised Pill Tag */}
                <div className="inline-flex items-center gap-3 bg-white/10 backdrop-blur-md border border-white/20 rounded-full px-6 py-3 mb-6">
                  <GraduationCap className="w-7 h-7 text-white" />
                  <span className="text-white font-bold text-xl tracking-widest uppercase">
                    THE FUTURE OF EDUCATION
                  </span>
                </div>

                {/* Main Heading */}
                <h1 className="text-6xl lg:text-8xl font-bold leading-tight mb-6">
                  <span className="text-white block">One Platform.</span>
                  <span className="text-[#219EBC] block">Every Learning Possibility.</span>
                </h1>

                {/* Description */}
                <p className="text-xl lg:text-2xl text-white/90 leading-relaxed mb-8 max-w-2xl">
                  The Complete School Management & E-Learning Platform. Connecting schools, teachers, students and parents through smarter school management, digital learning and meaningful collaboration.
                </p>
              </>
            )}

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
              <Button
                size="lg"
                className="bg-[#FB8500] hover:bg-[#FFB703] text-white px-8 py-4 text-lg font-semibold"
                onClick={() => {
                  const demoUrl = settings.youtubeDemoUrl || 'https://www.youtube.com/watch?v=demo'
                  window.open(demoUrl, '_blank')
                }}
              >
                Watch Demo
              </Button>
              <Button
                size="lg"
                className="bg-[#219EBC] hover:bg-[#1975a8] text-white px-8 py-4 text-lg font-semibold"
                onClick={() => {
                  const featuresSection = document.getElementById('features')
                  if (featuresSection) {
                    featuresSection.scrollIntoView({ behavior: 'smooth' })
                  }
                }}
              >
                Explore Eliquick
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Inquiry Modal */}
      <InquiryModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        referralCode={referralCode}
      />

      {/* Eliquick Open Class Feature Modal */}
      <Dialog open={isFeatureModalOpen} onOpenChange={setIsFeatureModalOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3 text-2xl">
              <Crown className="w-8 h-8 text-eliquick-orange" />
              🎓 Eliquick Open Class
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-6 py-4">
            {/* Overview */}
            <div className="bg-gradient-to-r from-eliquick-navy/10 to-eliquick-blue/10 p-6 rounded-lg border border-eliquick-blue/30">
              <h3 className="text-xl font-bold text-eliquick-navy mb-3">Curated Live-Learning Experience</h3>
              <p className="text-slate-700">
                Connect with expert examiners across Kenya for live, interactive classes. Browse approved sessions, 
                join free or sponsored classes directly, or subscribe to premium content with M-Pesa payment.
              </p>
            </div>

            {/* Access Types */}
            <div>
              <h3 className="text-lg font-bold text-eliquick-navy mb-4 flex items-center gap-2">
                <Lock className="w-5 h-5 text-eliquick-blue" />
                Access Types
              </h3>
              <div className="space-y-3">
                <div className="flex items-start gap-3 p-4 bg-eliquick-sky/20 rounded-lg border border-eliquick-sky/40">
                  <Gift className="w-6 h-6 text-eliquick-orange mt-1" />
                  <div>
                    <span className="font-semibold text-eliquick-navy">🆓 Free Classes</span>
                    <p className="text-sm text-slate-700">Join directly without any payment</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-4 bg-eliquick-blue/20 rounded-lg border border-eliquick-blue/40">
                  <Gift className="w-6 h-6 text-eliquick-orange mt-1" />
                  <div>
                    <span className="font-semibold text-eliquick-navy">🎁 Sponsored Classes</span>
                    <p className="text-sm text-slate-700">Access provided by sponsors, join directly</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-4 bg-eliquick-navy/10 rounded-lg border border-eliquick-navy/30">
                  <Lock className="w-6 h-6 text-eliquick-blue mt-1" />
                  <div>
                    <span className="font-semibold text-eliquick-navy">🔒 Subscription Required</span>
                    <p className="text-sm text-slate-700">Pay with M-Pesa to unlock premium content</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Class Information */}
            <div>
              <h3 className="text-lg font-bold text-eliquick-navy mb-4 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-eliquick-blue" />
                Class Information
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="flex items-center gap-2 text-sm text-slate-700">
                  <Calendar className="w-4 h-4 text-eliquick-orange" />
                  <span>Scheduled Date</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-slate-700">
                  <Clock className="w-4 h-4 text-eliquick-orange" />
                  <span>Start Time</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-slate-700">
                  <BookOpen className="w-4 h-4 text-eliquick-blue" />
                  <span>Subject & Grade</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-slate-700">
                  <GraduationCap className="w-4 h-4 text-eliquick-blue" />
                  <span>Expert Examiner</span>
                </div>
              </div>
            </div>

            {/* M-Pesa Integration */}
            <div className="bg-gradient-to-r from-eliquick-sky/20 to-eliquick-blue/20 p-4 rounded-lg border border-eliquick-blue/40">
              <h3 className="font-bold text-eliquick-navy mb-2 flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-eliquick-orange" />
                Secure M-Pesa Payment
              </h3>
              <p className="text-sm text-slate-700">
                For subscription classes, pay securely using M-Pesa STK Push. Enter your phone number, 
                receive payment prompt, enter PIN, and get instant access to premium content.
              </p>
            </div>

            {/* CTA Button */}
            <div className="flex justify-center pt-4">
              <Button 
                size="lg" 
                className="bg-gradient-to-r from-eliquick-blue to-eliquick-orange hover:from-eliquick-navy hover:to-eliquick-yellow text-white px-8"
                onClick={() => {
                  setIsFeatureModalOpen(false)
                  window.location.href = '/open-classes'
                }}
              >
                <Sparkles className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </section>
  )
}
