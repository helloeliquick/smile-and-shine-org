'use client'

import { X } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface AboutModalProps {
  isOpen: boolean
  onClose: () => void
}

export function AboutModal({ isOpen, onClose }: AboutModalProps) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6 rounded-t-2xl">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold">About Eliquick</h2>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="text-white hover:bg-white/20"
            >
              <X className="h-6 w-6" />
            </Button>
          </div>
        </div>

        {/* Content */}
        <div className="p-8 space-y-6">
          <div className="prose prose-lg max-w-none">
            <p className="text-gray-700 leading-relaxed">
              Eliquick is a modern digital education platform transforming how learning happens through smart, connected, and accessible technology. The name "Eliquick" is derived from two meaningful words — the Swahili word "Elimu" meaning education and the English word "Quick", meaning fast. Together, they form "Eliquick", meaning "Education Quickly" — a vision built around delivering quality education faster, smarter, and without barriers.
            </p>

            <p className="text-gray-700 leading-relaxed">
              Eliquick was created to solve real challenges in education such as fragmented learning systems, limited access to educational resources, poor communication, and time-consuming academic processes. We believe education should be simple, engaging, organized, and available anytime, anywhere.
            </p>

            <p className="text-gray-700 leading-relaxed">
              Our platform brings together everything needed for modern learning in one powerful ecosystem — including live classes, recorded lessons, audio learning, assignments, tests and examinations, digital resources, performance tracking, communication tools, and intelligent school management solutions. By combining technology with education, Eliquick creates a seamless learning experience that improves engagement, saves time, and enhances academic success.
            </p>

            <p className="text-gray-700 leading-relaxed font-medium">
              At Eliquick, our mission is to make education faster, smarter, accessible, and impactful, empowering learning without limitations and helping institutions embrace the future of education.
            </p>
          </div>

          {/* Footer */}
          <div className="pt-6 border-t border-gray-200">
            <Button
              onClick={onClose}
              className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white"
            >
              Close
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
