import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Target, Users, Lightbulb, Award, Globe, Heart } from 'lucide-react'
import Link from 'next/link'

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">About Eliquick</h1>
          <p className="text-lg text-gray-600">
            Transforming education through technology
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Mission Section */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-gray-900 mb-6">Our Mission</h2>
          <p className="text-lg text-gray-700 mb-4">
            Eliquick is dedicated to revolutionizing education by providing a comprehensive digital ecosystem that connects schools, teachers, students, and parents. Our platform simplifies educational management, enhances learning experiences, and fosters better communication between all stakeholders.
          </p>
          <p className="text-lg text-gray-700">
            We believe that technology should empower education, not complicate it. Our goal is to make quality education accessible, manageable, and engaging for everyone involved in the learning process.
          </p>
        </div>

        {/* Values */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-gray-900 mb-6">Our Values</h2>
          <div className="grid md:grid-cols-3 gap-6">
            <Card className="border-2 border-blue-200">
              <CardHeader>
                <Target className="h-8 w-8 text-blue-600 mb-2" />
                <CardTitle>Innovation</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700">
                  We continuously innovate to provide cutting-edge solutions that address real educational challenges.
                </p>
              </CardContent>
            </Card>

            <Card className="border-2 border-green-200">
              <CardHeader>
                <Users className="h-8 w-8 text-green-600 mb-2" />
                <CardTitle>Collaboration</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700">
                  We foster collaboration between teachers, students, parents, and administrators to create a supportive learning environment.
                </p>
              </CardContent>
            </Card>

            <Card className="border-2 border-purple-200">
              <CardHeader>
                <Lightbulb className="h-8 w-8 text-purple-600 mb-2" />
                <CardTitle>Excellence</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700">
                  We strive for excellence in everything we do, from platform features to customer support.
                </p>
              </CardContent>
            </Card>

            <Card className="border-2 border-orange-200">
              <CardHeader>
                <Award className="h-8 w-8 text-orange-600 mb-2" />
                <CardTitle>Integrity</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700">
                  We operate with transparency, honesty, and ethical practices in all our dealings.
                </p>
              </CardContent>
            </Card>

            <Card className="border-2 border-red-200">
              <CardHeader>
                <Globe className="h-8 w-8 text-red-600 mb-2" />
                <CardTitle>Accessibility</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700">
                  We make education accessible to everyone, regardless of location or resources.
                </p>
              </CardContent>
            </Card>

            <Card className="border-2 border-pink-200">
              <CardHeader>
                <Heart className="h-8 w-8 text-pink-600 mb-2" />
                <CardTitle>Passion</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700">
                  We are passionate about education and committed to making a positive impact.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Story */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-gray-900 mb-6">Our Story</h2>
          <div className="bg-white rounded-lg p-8 border border-gray-200">
            <p className="text-lg text-gray-700 mb-4">
              Eliquick was founded with a simple vision: to make education management seamless and effective. We recognized the challenges faced by schools, teachers, students, and parents in the traditional education system - fragmented communication, manual processes, and lack of real-time insights.
            </p>
            <p className="text-lg text-gray-700 mb-4">
              Our team of educators, technologists, and innovators came together to build a platform that addresses these challenges head-on. We've worked closely with schools across the region to understand their needs and develop solutions that make a real difference.
            </p>
            <p className="text-lg text-gray-700">
              Today, Eliquick serves hundreds of schools and thousands of students, helping them achieve better educational outcomes through technology. We continue to grow and evolve, always keeping our mission at the heart of everything we do.
            </p>
          </div>
        </div>

        {/* Team */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-gray-900 mb-6">Our Team</h2>
          <p className="text-lg text-gray-700 mb-4">
            Our team consists of passionate individuals with diverse backgrounds in education, technology, and business. We are united by our commitment to transforming education and creating a better future for learners everywhere.
          </p>
          <p className="text-lg text-gray-700">
            From our developers building robust features to our support team helping users every day, everyone at Eliquick plays a crucial role in our mission to revolutionize education.
          </p>
        </div>

        {/* CTA */}
        <Card className="bg-blue-50 border-blue-200">
          <CardHeader>
            <CardTitle>Join Our Journey</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-700 mb-6">
              Whether you're a school looking to transform your operations or an individual passionate about education, we'd love to hear from you.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Button asChild size="lg">
                <Link href="/#contact">Contact Us</Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/careers">View Careers</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
