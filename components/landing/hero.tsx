import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ArrowRight } from 'lucide-react'

export function Hero() {
  return (
    <section className="relative px-4 sm:px-6 lg:px-8 py-20 sm:py-32 md:py-40">
      <div className="max-w-4xl mx-auto text-center space-y-8">
        {/* Badge */}
        <div className="inline-block">
          <div className="px-3 py-1 bg-primary/10 border border-primary/20 rounded-full text-sm font-medium text-primary">
            Transform Your School Today
          </div>
        </div>

        {/* Headline */}
        <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-balance">
          The complete platform for <span className="text-primary">connected learning</span>
        </h1>

        {/* Subheadline */}
        <p className="text-lg sm:text-xl text-foreground/60 text-balance max-w-2xl mx-auto">
          Unite teachers, students, and parents in one intuitive ecosystem. Manage classes, assignments, attendance, and communication seamlessly.
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
          <Link href="/signup">
            <Button size="lg" className="gap-2">
              Start Free Trial
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
          <Link href="/login">
            <Button variant="outline" size="lg">
              Request Demo
            </Button>
          </Link>
        </div>

        {/* Trust Badges */}
        <div className="pt-8 border-t border-border">
          <p className="text-sm text-foreground/50 mb-6">Trusted by schools worldwide</p>
          <div className="flex flex-wrap items-center justify-center gap-8">
            <div className="text-foreground/40 font-semibold text-sm">5000+ Schools</div>
            <div className="h-6 w-px bg-border" />
            <div className="text-foreground/40 font-semibold text-sm">250K+ Users</div>
            <div className="h-6 w-px bg-border" />
            <div className="text-foreground/40 font-semibold text-sm">99.9% Uptime</div>
          </div>
        </div>
      </div>
    </section>
  )
}
