'use client'

import { SmileHeader } from '@/components/landing/smile-header'
import { SmileHero } from '@/components/landing/smile-hero'
import { SmileWhoWeAre } from '@/components/landing/smile-who-we-are'
import { SmileImpact } from '@/components/landing/smile-impact'
import { SmileMissionVision } from '@/components/landing/smile-mission-vision'
import { SmileThematicAreas } from '@/components/landing/smile-thematic-areas'
import { SmileGetInvolved } from '@/components/landing/smile-get-involved'
import { SmileFooter } from '@/components/landing/smile-footer'

export default function HomePage() {
  return (
    <div className="flex flex-col min-h-screen bg-white">
      <SmileHeader />
      <main className="flex-1">
        <SmileHero />
        <SmileWhoWeAre />
        <SmileImpact />
        <SmileMissionVision />
        <SmileThematicAreas />
        <SmileGetInvolved />
      </main>
      <SmileFooter />
    </div>
  )
}
