'use client'

import { useState, useEffect } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Gift, Copy, Check, Share2, MessageCircle, Mail } from 'lucide-react'

interface ReferralModalProps {
  isOpen: boolean
  onClose: () => void
}

export function ReferralModal({ isOpen, onClose }: ReferralModalProps) {
  const [referralCode, setReferralCode] = useState('')
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (isOpen) {
      generateReferralCode()
    }
  }, [isOpen])

  const generateReferralCode = () => {
    // Generate unique referral code (format: ELIQ-XXXXX)
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
    let code = 'ELIQ-'
    for (let i = 0; i < 5; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length))
    }
    setReferralCode(code)
  }

  const copyToClipboard = () => {
    const referralLink = `https://www.eliquick.com?ref=${referralCode}`
    navigator.clipboard.writeText(referralLink)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const shareViaWhatsApp = () => {
    const message = `Join Eliquick for free! Use my referral code: ${referralCode} to get 10% off your first subscription. https://www.eliquick.com?ref=${referralCode}`
    const url = `https://wa.me/?text=${encodeURIComponent(message)}`
    window.open(url, '_blank')
  }

  const shareViaTwitter = () => {
    const message = `Join Eliquick for free! Use my referral code: ${referralCode} to get 10% off your first subscription. #Eliquick #Education`
    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(message)}&url=https://www.eliquick.com?ref=${referralCode}`
    window.open(url, '_blank')
  }

  const shareViaEmail = () => {
    const subject = 'Join Eliquick - Get 10% Off!'
    const body = `Hi,\n\nI wanted to share Eliquick with you. It's an amazing educational platform.\n\nUse my referral code: ${referralCode} to get 10% off your first subscription.\n\nSign up here: https://www.eliquick.com?ref=${referralCode}\n\nBest regards!`
    const url = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
    window.open(url, '_blank')
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold flex items-center gap-2">
            <Gift className="w-6 h-6 text-orange-500" />
            Refer & Earn
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Your Referral Code */}
          <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-4 rounded-lg border border-blue-200">
            <h3 className="font-semibold mb-3 text-gray-800">Your Unique Referral Code</h3>
            <div className="flex items-center gap-2">
              <div className="flex-1 bg-white border border-blue-300 rounded px-3 py-2">
                <span className="text-lg font-bold text-blue-600 tracking-wider">{referralCode}</span>
              </div>
              <Button
                onClick={copyToClipboard}
                className="bg-blue-600 hover:bg-blue-700"
                size="sm"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Copied!' : 'Copy'}
              </Button>
            </div>
            <p className="text-xs text-gray-600 mt-2">
              Share link: <span className="font-mono text-blue-600 text-xs">https://www.eliquick.com?ref={referralCode}</span>
            </p>
          </div>

          {/* Share Buttons */}
          <div>
            <h3 className="font-semibold mb-3 text-gray-800 flex items-center gap-2">
              <Share2 className="w-4 h-4" />
              Share Your Referral
            </h3>
            <div className="grid grid-cols-3 gap-2">
              <Button
                onClick={shareViaWhatsApp}
                className="bg-green-500 hover:bg-green-600 flex flex-col items-center gap-1 py-4"
              >
                <MessageCircle className="w-5 h-5" />
                <span className="text-xs">WhatsApp</span>
              </Button>
              <Button
                onClick={shareViaTwitter}
                className="bg-blue-400 hover:bg-blue-500 flex flex-col items-center gap-1 py-4"
              >
                <Share2 className="w-5 h-5" />
                <span className="text-xs">Twitter</span>
              </Button>
              <Button
                onClick={shareViaEmail}
                className="bg-gray-600 hover:bg-gray-700 flex flex-col items-center gap-1 py-4"
              >
                <Mail className="w-5 h-5" />
                <span className="text-xs">Email</span>
              </Button>
            </div>
          </div>

          {/* How It Works */}
          <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-4 rounded-lg border border-blue-200">
            <h3 className="font-semibold mb-4 text-gray-800">How It Works</h3>
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0">1</div>
                <div>
                  <div className="font-medium text-gray-800 text-sm">Share your unique code with friends</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0">2</div>
                <div>
                  <div className="font-medium text-gray-800 text-sm">Friends get 10% discount on their first subscription</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0">3</div>
                <div>
                  <div className="font-medium text-gray-800 text-sm">You earn rewards for every successful referral</div>
                </div>
              </div>
            </div>
          </div>

          {/* CTA */}
          <div className="text-center">
            <p className="text-sm text-gray-600">
              Start referring today and watch your rewards grow!
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
