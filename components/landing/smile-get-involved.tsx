'use client'

import Link from 'next/link'
import { Heart, Users, Handshake, DollarSign, ArrowRight } from 'lucide-react'

interface InvolvementOption {
  icon: any
  title: string
  description: string
  color: string
  hoverColor: string
  link: string
}

const involvementOptions: InvolvementOption[] = [
  {
    icon: Heart,
    title: 'Volunteer With Us',
    description: 'Share your time, skills, and passion to make a real difference in communities. Join our team of dedicated volunteers working on the ground.',
    color: 'bg-smile-purple',
    hoverColor: 'hover:bg-smile-green',
    link: '/volunteer',
  },
  {
    icon: Users,
    title: 'Become a Member',
    description: 'Join the Smile & Shine Foundation family as a member. Participate in our programs, contribute to our mission, and help shape our future.',
    color: 'bg-smile-green',
    hoverColor: 'hover:bg-smile-purple',
    link: '/member',
  },
  {
    icon: Handshake,
    title: 'Partner With Us',
    description: 'Organizations, institutions, and businesses can partner with us to create impactful collaborations and expand our reach together.',
    color: 'bg-smile-yellow',
    hoverColor: 'hover:bg-smile-purple',
    link: '/partner',
  },
  {
    icon: DollarSign,
    title: 'Donate to Support Our Work',
    description: 'Your generosity powers our programs. Every contribution helps us advance dignity, protect rights, and build brighter futures.',
    color: 'bg-smile-purple',
    hoverColor: 'hover:bg-smile-green',
    link: '/donate',
  },
]

export function SmileGetInvolved() {
  return (
    <section id="get-involved" className="py-20 bg-smile-mint">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-smile-charcoal mb-4">
            Get Involved
          </h2>
          <p className="text-lg text-smile-charcoal/70 max-w-3xl mx-auto">
            There are many ways to join our mission and make a lasting impact
          </p>
        </div>

        {/* Involvement Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {involvementOptions.map((option, index) => (
            <div
              key={index}
              className="group bg-white rounded-2xl p-8 shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
            >
              {/* Icon */}
              <div className={`flex items-center justify-center w-16 h-16 ${option.color} rounded-full mb-6 group-hover:${option.hoverColor} transition-colors`}>
                <option.icon className="w-8 h-8 text-white" />
              </div>

              {/* Title */}
              <h3 className="text-xl font-bold text-smile-charcoal mb-3 group-hover:text-smile-purple transition-colors">
                {option.title}
              </h3>

              {/* Description */}
              <p className="text-smile-charcoal/70 text-sm leading-relaxed mb-6">
                {option.description}
              </p>

              {/* CTA Button */}
              <Link href={option.link} className={`w-full ${option.color} ${option.hoverColor} text-white py-3 rounded-lg font-semibold transition-colors flex items-center justify-center gap-2`}>
                Get Started
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ))}
        </div>

        {/* Additional CTA */}
        <div className="mt-16 text-center">
          <div className="bg-white rounded-2xl p-8 md:p-12 shadow-lg max-w-4xl mx-auto">
            <h3 className="text-2xl md:text-3xl font-bold text-smile-charcoal mb-4">
              Ready to Make a Difference?
            </h3>
            <p className="text-lg text-smile-charcoal/70 mb-6">
              Whether you have time to give, skills to share, or resources to contribute, there's a place for you in the Smile & Shine Foundation community.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/donate" className="bg-smile-purple hover:bg-smile-green text-white px-8 py-4 rounded-full font-semibold shadow-lg hover:shadow-xl transition-all">
                Donate Now
              </Link>
              <Link href="/contact" className="border-2 border-smile-purple text-smile-purple hover:bg-smile-lavender px-8 py-4 rounded-full font-semibold transition-all">
                Contact Us
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
