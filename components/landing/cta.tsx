import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ArrowRight } from 'lucide-react'

export function CTA() {
  return (
    <section id="cta" className="px-4 sm:px-6 lg:px-8 py-20">
      <div className="max-w-4xl mx-auto bg-gradient-to-r from-yellow-400 to-yellow-500 border-2 border-yellow-600 rounded-2xl p-12 text-center shadow-2xl transform hover:scale-105 transition-all duration-300">
        <div className="mb-6">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white rounded-full mb-4">
            <svg className="w-8 h-8 text-yellow-600" fill="currentColor" viewBox="0 0 20 20">
              <path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6z"/>
            </svg>
          </div>
        </div>
        
        <h2 className="text-3xl sm:text-4xl font-bold mb-4 text-gray-900">
          Subscribe to Our Premium Plans
        </h2>
        <p className="text-lg text-gray-800 mb-8 max-w-2xl mx-auto font-medium">
          Unlock the full potential of Eliquick Academy with our premium subscription plans. Get exclusive access to advanced features and personalized learning experiences.
        </p>
        
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-8">
          <Link href="/subscription">
            <Button size="lg" className="bg-gray-900 hover:bg-gray-800 text-white gap-2 px-8 py-3 rounded-lg font-semibold">
              Subscribe Now
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
          <Link href="/login">
            <Button variant="outline" size="lg" className="bg-white hover:bg-gray-50 text-gray-900 border-gray-300 px-8 py-3 rounded-lg font-semibold">
              Existing Member
            </Button>
          </Link>
        </div>

        <div className="bg-white/20 backdrop-blur-sm rounded-lg p-4 border border-white/30">
          <p className="text-sm text-gray-800 font-medium">
            <span className="text-yellow-800 font-bold">✓</span> Full access to all premium features
            <span className="mx-2">•</span>
            <span className="text-yellow-800 font-bold">✓</span> No hidden fees
            <span className="mx-2">•</span>
            <span className="text-yellow-800 font-bold">✓</span> Cancel anytime
          </p>
        </div>
      </div>
    </section>
  )
}
