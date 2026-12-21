import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Mail, Phone, MapPin, MessageCircle, Send } from 'lucide-react'
import Link from 'next/link'

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-smile-lavender to-smile-mint">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <h1 className="text-4xl font-bold text-smile-charcoal mb-2">Contact Us</h1>
          <p className="text-lg text-smile-charcoal/70">
            Get in touch with Smile & Shine Foundation
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid md:grid-cols-2 gap-8">
          {/* Contact Information */}
          <div>
            <h2 className="text-2xl font-bold text-smile-charcoal mb-6">Get in Touch</h2>
            
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Mail className="h-5 w-5 text-smile-purple" />
                  Email
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-smile-charcoal/70 mb-2">For general inquiries:</p>
                <a href="mailto:info@smileandshinefoundation.org" className="text-smile-purple hover:underline">
                  info@smileandshinefoundation.org
                </a>
                <p className="text-smile-charcoal/70 mt-4 mb-2">For grants:</p>
                <a href="mailto:grants@smileandshinefoundation.org" className="text-smile-purple hover:underline">
                  grants@smileandshinefoundation.org
                </a>
                <p className="text-smile-charcoal/70 mt-4 mb-2">For partnerships:</p>
                <a href="mailto:admin@smileandshinefoundation.org" className="text-smile-purple hover:underline">
                  admin@smileandshinefoundation.org
                </a>
              </CardContent>
            </Card>

            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Phone className="h-5 w-5 text-smile-green" />
                  Phone
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-smile-charcoal/70 mb-2">Main line:</p>
                <a href="tel:+254700000000" className="text-smile-green hover:underline">
                  +254 700 000 000
                </a>
              </CardContent>
            </Card>

            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageCircle className="h-5 w-5 text-smile-green" />
                  WhatsApp
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-smile-charcoal/70 mb-2">Chat with us on WhatsApp:</p>
                <a 
                  href="https://wa.me/254700000000" 
                  className="text-smile-green hover:underline"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  +254 700 000 000
                </a>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-smile-purple" />
                  Office
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-smile-charcoal/70">
                  West Pokot County<br />
                  Kenya, East Africa
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Contact Form */}
          <div>
            <h2 className="text-2xl font-bold text-smile-charcoal mb-6">Send us a Message</h2>
            
            <Card>
              <CardContent className="pt-6">
                <form className="space-y-4">
                  <div>
                    <label htmlFor="name" className="block text-sm font-medium text-smile-charcoal mb-1">
                      Name
                    </label>
                    <input
                      type="text"
                      id="name"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-smile-purple"
                      placeholder="Your name"
                    />
                  </div>

                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-smile-charcoal mb-1">
                      Email
                    </label>
                    <input
                      type="email"
                      id="email"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-smile-purple"
                      placeholder="your@email.com"
                    />
                  </div>

                  <div>
                    <label htmlFor="subject" className="block text-sm font-medium text-smile-charcoal mb-1">
                      Subject
                    </label>
                    <input
                      type="text"
                      id="subject"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-smile-purple"
                      placeholder="How can we help?"
                    />
                  </div>

                  <div>
                    <label htmlFor="message" className="block text-sm font-medium text-smile-charcoal mb-1">
                      Message
                    </label>
                    <textarea
                      id="message"
                      rows={5}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-smile-purple"
                      placeholder="Tell us more..."
                    />
                  </div>

                  <Button type="submit" className="w-full bg-smile-purple hover:bg-smile-green text-white" size="lg">
                    <Send className="mr-2 h-4 w-4" />
                    Send Message
                  </Button>
                </form>
              </CardContent>
            </Card>

            {/* Quick Links */}
            <Card className="mt-6 bg-smile-lavender border-smile-purple/20">
              <CardHeader>
                <CardTitle>Quick Links</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <Link href="/about" className="block text-smile-purple hover:underline">
                    About Us - Learn more about Smile & Shine Foundation
                  </Link>
                  <Link href="/donate" className="block text-smile-purple hover:underline">
                    Donate - Support our work
                  </Link>
                  <Link href="/volunteer" className="block text-smile-purple hover:underline">
                    Volunteer - Join our team
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Business Hours */}
        <Card className="mt-12">
          <CardHeader>
            <CardTitle>Business Hours</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-4 text-smile-charcoal/70">
              <div>
                <p className="font-medium">Monday - Friday</p>
                <p>8:00 AM - 5:00 PM EAT</p>
              </div>
              <div>
                <p className="font-medium">Saturday</p>
                <p>9:00 AM - 1:00 PM EAT</p>
              </div>
              <div>
                <p className="font-medium">Sunday</p>
                <p>Closed</p>
              </div>
              <div>
                <p className="font-medium">Public Holidays</p>
                <p>Closed</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
