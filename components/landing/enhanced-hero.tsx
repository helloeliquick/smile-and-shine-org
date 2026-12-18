import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ArrowRight } from 'lucide-react'
import HeroImageCarousel from '@/components/HeroImageCarousel'

export function EnhancedHero() {
  return (
    <section className="relative min-h-screen flex">
      {/* Left half - Auto-scrolling images */}
      <div className="w-1/2 h-full relative">
        <HeroImageCarousel
          className="w-full h-full"
          autoScroll={true}
          scrollInterval={4000}
          showIndicators={true}
          showControls={false}
        />
      </div>

      {/* Right half - Hero content */}
      <div className="w-1/2 h-full flex items-center justify-center px-8 lg:px-12">
        <div className="max-w-2xl w-full space-y-8">
          {/* Badge */}
          <div className="inline-block">
            <div className="px-3 py-1 bg-primary/10 border border-primary/20 rounded-full text-sm font-medium text-primary">
              Transform Your School Today
            </div>
          </div>

          {/* Headline */}
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-balance">
            The complete platform for <span className="text-primary">connected learning</span>
          </h1>

          {/* Subheadline */}
          <p className="text-lg sm:text-xl text-foreground/60 text-balance max-w-xl">
            Unite teachers, students, and parents in one intuitive ecosystem. Manage classes, assignments, attendance, and communication seamlessly.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center gap-4 pt-4">
            <Link href="/signup">
              <Button size="lg" className="gap-2 w-full sm:w-auto">
                Start Free Trial
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/login">
              <Button variant="outline" size="lg" className="w-full sm:w-auto">
                Request Demo
              </Button>
            </Link>
          </div>

          {/* Trust Badges */}
          <div className="pt-8 border-t border-border">
            <p className="text-sm text-foreground/50 mb-6">Trusted by schools worldwide</p>
            <div className="flex flex-wrap items-center gap-8">
              <div className="text-foreground/40 font-semibold text-sm">5000+ Schools</div>
              <div className="h-6 w-px bg-border" />
              <div className="text-foreground/40 font-semibold text-sm">250K+ Users</div>
              <div className="h-6 w-px bg-border" />
              <div className="text-foreground/40 font-semibold text-sm">99.9% Uptime</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
