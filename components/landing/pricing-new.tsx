'use client'

import { Button } from '@/components/ui/button'
import { Check, Sparkles } from 'lucide-react'

export function PricingNew() {
  return (
    <section className="py-20 bg-gray-50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Simple, transparent pricing
          </h2>
          <p className="text-xl text-gray-600">
            One comprehensive plan for all your educational needs
          </p>
        </div>

        {/* Single Pricing Card */}
        <div className="max-w-2xl mx-auto">
          <div className="bg-gradient-to-br from-blue-600 to-purple-600 rounded-3xl shadow-2xl p-8 text-white relative overflow-hidden">
            {/* Background Decoration */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16"></div>
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full -ml-12 -mb-12"></div>

            {/* Popular Badge */}
            <div className="absolute -top-4 right-4">
              <div className="bg-yellow-400 text-yellow-900 text-sm font-bold px-4 py-2 rounded-full flex items-center space-x-2">
                <Sparkles className="w-4 h-4" />
                <span>POPULAR</span>
              </div>
            </div>

            <div className="relative z-10">
              <div className="text-center mb-8">
                <h3 className="text-3xl font-bold mb-6">
                  Eliquick Complete
                </h3>
                
                {/* Pricing Options */}
                <div className="space-y-4 mb-8">
                  <div className="bg-white/20 backdrop-blur-sm rounded-xl p-6">
                    <div className="text-4xl font-bold mb-2">
                      Ksh 5,000<span className="text-lg font-normal">/month</span>
                    </div>
                    <p className="text-white/90">Billed monthly</p>
                  </div>
                  
                  <div className="text-white/80 text-center mb-4">
                    OR
                  </div>
                  
                  <div className="bg-green-500/30 backdrop-blur-sm rounded-xl p-6 border-2 border-green-400">
                    <div className="text-4xl font-bold mb-2">
                      Ksh 60,000<span className="text-lg font-normal">/year</span>
                    </div>
                    <p className="text-white/90">Save Ksh 0,000 annually!</p>
                  </div>
                </div>
              </div>

              {/* Features List */}
              <div className="space-y-4 mb-8">
                <h4 className="text-xl font-semibold text-center mb-6">
                  Everything you need for complete school management
                </h4>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center space-x-3">
                    <Check className="w-5 h-5 text-green-300" />
                    <span className="text-white">Unlimited Students</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Check className="w-5 h-5 text-green-300" />
                    <span className="text-white">Unlimited Classes</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Check className="w-5 h-5 text-green-300" />
                    <span className="text-white">All Dashboard Access</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Check className="w-5 h-5 text-green-300" />
                    <span className="text-white">Student Dashboard (16 Features)</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Check className="w-5 h-5 text-green-300" />
                    <span className="text-white">Teacher Dashboard (15 Features)</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Check className="w-5 h-5 text-green-300" />
                    <span className="text-white">Parent Dashboard (8 Features)</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Check className="w-5 h-5 text-green-300" />
                    <span className="text-white">Branch Admin Access</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Check className="w-5 h-5 text-green-300" />
                    <span className="text-white">Super Admin Access</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Check className="w-5 h-5 text-green-300" />
                    <span className="text-white">Complete Analytics</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Check className="w-5 h-5 text-green-300" />
                    <span className="text-white">Real-time Communication</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Check className="w-5 h-5 text-green-300" />
                    <span className="text-white">Assignment & Test Management</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Check className="w-5 h-5 text-green-300" />
                    <span className="text-white">Grade Management</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Check className="w-5 h-5 text-green-300" />
                    <span className="text-white">Attendance Tracking</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Check className="w-5 h-5 text-green-300" />
                    <span className="text-white">Results Management</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Check className="w-5 h-5 text-green-300" />
                    <span className="text-white">Live Tutorials</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Check className="w-5 h-5 text-green-300" />
                    <span className="text-white">Gamified Learning</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Check className="w-5 h-5 text-green-300" />
                    <span className="text-white">Mobile App Access</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Check className="w-5 h-5 text-green-300" />
                    <span className="text-white">24/7 Support</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Check className="w-5 h-5 text-green-300" />
                    <span className="text-white">Regular Updates</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Check className="w-5 h-5 text-green-300" />
                    <span className="text-white">Data Backup & Security</span>
                  </div>
                </div>
              </div>

              {/* CTA Button */}
              <Button className="w-full bg-white text-blue-600 hover:bg-blue-50 py-4 text-lg font-bold">
                Get Started Now
              </Button>

              <div className="text-center mt-4 text-white/90">
                <p>No hidden fees. Cancel anytime.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
